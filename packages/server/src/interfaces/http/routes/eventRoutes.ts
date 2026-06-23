/**
 * eventRoutes — wires URL patterns to EventController methods.
 */

import { Router } from "express";
import type { EventController } from "../controllers/EventController";

export function createEventRouter(controller: EventController): Router {
  const router = Router();

  // Range query must come before /:id to avoid matching "range" as an id
  router.get("/range", controller.getEventsByRange);

  router.get("/",      controller.listEvents);
  router.get("/:id",   controller.getEvent);
  router.post("/",     controller.createEvent);
  router.patch("/:id", controller.updateEvent);
  router.delete("/:id", controller.deleteEvent);

  return router;
}
