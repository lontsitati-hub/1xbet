import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { verifyFirebaseIdToken } from "./sdk";

const ADMIN_APP_NAME = "onexbet-firebase-admin";
const UID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export class FirebaseAdminOperationError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = "FirebaseAdminOperationError";
  }
}

type FirebaseAdminServices = {
  app: App;
  auth: Auth;
  firestore: Firestore;
};

function readServiceAccount(): {
  projectId: string;
  clientEmail: string;
  privateKey: string;
} {
  const raw = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) {
    throw new FirebaseAdminOperationError(
      "La suppression Firebase Authentication n’est pas configurée sur le serveur.",
      503,
      "firebase-admin-not-configured",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    try {
      parsed = JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
    } catch {
      throw new FirebaseAdminOperationError(
        "Les identifiants Firebase Admin du serveur sont invalides.",
        503,
        "firebase-admin-invalid-config",
      );
    }
  }

  if (!parsed || typeof parsed !== "object") {
    throw new FirebaseAdminOperationError(
      "Les identifiants Firebase Admin du serveur sont invalides.",
      503,
      "firebase-admin-invalid-config",
    );
  }
  const account = parsed as Record<string, unknown>;
  const projectId = String(account.project_id ?? process.env.FIREBASE_PROJECT_ID ?? "").trim();
  const clientEmail = String(account.client_email ?? "").trim();
  const privateKey = String(account.private_key ?? "").replace(/\\n/g, "\n").trim();
  if (!projectId || !clientEmail || !privateKey.includes("BEGIN PRIVATE KEY")) {
    throw new FirebaseAdminOperationError(
      "Les identifiants Firebase Admin du serveur sont incomplets.",
      503,
      "firebase-admin-invalid-config",
    );
  }
  return { projectId, clientEmail, privateKey };
}

function getFirebaseAdminServices(): FirebaseAdminServices {
  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  const app = existing ?? initializeApp(
    { credential: cert(readServiceAccount()) },
    ADMIN_APP_NAME,
  );
  return { app, auth: getAuth(app), firestore: getFirestore(app) };
}

function bearerToken(authorization: string | undefined): string {
  if (!authorization?.startsWith("Bearer ")) {
    throw new FirebaseAdminOperationError(
      "Authentification administrateur requise.",
      401,
      "admin-auth-required",
    );
  }
  const token = authorization.slice("Bearer ".length).trim();
  if (!token) {
    throw new FirebaseAdminOperationError(
      "Authentification administrateur requise.",
      401,
      "admin-auth-required",
    );
  }
  return token;
}

/**
 * Supprime un compte utilisateur uniquement après avoir vérifié le rôle admin
 * dans Firestore avec les privilèges Admin SDK. Les comptes admin sont exclus.
 */
export async function deleteFirebaseUserAccount(
  authorization: string | undefined,
  targetUid: string,
): Promise<void> {
  if (!UID_PATTERN.test(targetUid)) {
    throw new FirebaseAdminOperationError("Compte utilisateur invalide.", 400, "invalid-user-id");
  }

  const actor = await verifyFirebaseIdToken(bearerToken(authorization));
  const { auth, firestore } = getFirebaseAdminServices();
  const actorSnapshot = await firestore.collection("users").doc(actor.uid).get();
  if (!actorSnapshot.exists || String(actorSnapshot.data()?.role || "").toLowerCase() !== "admin") {
    throw new FirebaseAdminOperationError(
      "Seul l’administrateur peut supprimer des comptes.",
      403,
      "admin-required",
    );
  }
  if (actor.uid === targetUid) {
    throw new FirebaseAdminOperationError(
      "Un administrateur ne peut pas supprimer son propre compte depuis cette interface.",
      403,
      "self-delete-forbidden",
    );
  }

  const targetRef = firestore.collection("users").doc(targetUid);
  const targetSnapshot = await targetRef.get();
  if (!targetSnapshot.exists) {
    throw new FirebaseAdminOperationError("Compte utilisateur introuvable.", 404, "user-not-found");
  }
  if (String(targetSnapshot.data()?.role || "").toLowerCase() === "admin") {
    throw new FirebaseAdminOperationError(
      "Un compte administrateur ne peut pas être supprimé depuis cette interface.",
      403,
      "admin-target-forbidden",
    );
  }

  // La suppression Auth révoque aussi les sessions Firebase de l’utilisateur.
  // Une erreur autre que user-not-found doit empêcher de supprimer le profil seul.
  try {
    await auth.deleteUser(targetUid);
  } catch (error: any) {
    if (error?.code !== "auth/user-not-found") throw error;
  }

  // Nettoyage récursif du profil, de security/device/accessClock et de toute
  // sous-collection future attachée à users/{uid}.
  await firestore.recursiveDelete(targetRef);
}
