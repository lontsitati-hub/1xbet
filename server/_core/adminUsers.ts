import type { Express, Request, Response } from "express";
import {
  deleteFirebaseUserAccount,
  FirebaseAdminOperationError,
} from "./firebaseAdmin";

export function registerAdminUserRoutes(app: Express) {
  app.delete("/api/admin/users/:uid", async (req: Request, res: Response) => {
    const targetUid = String(req.params.uid || "").trim();
    try {
      await deleteFirebaseUserAccount(req.headers.authorization, targetUid);
      res.json({ success: true, uid: targetUid });
    } catch (error: any) {
      if (error instanceof FirebaseAdminOperationError) {
        res.status(error.statusCode).json({ error: error.message, code: error.code });
        return;
      }
      if (error?.code === "auth/id-token-expired" || error?.code === "auth/argument-error") {
        res.status(401).json({ error: "Session administrateur expirée. Reconnectez-vous." });
        return;
      }
      if (error?.code === "auth/invalid-credential") {
        res.status(503).json({ error: "Le service Firebase Authentication est momentanément indisponible." });
        return;
      }
      console.error("[admin-users] Firebase account deletion failed", error);
      res.status(500).json({ error: "Impossible de supprimer complètement ce compte pour le moment." });
    }
  });
}
