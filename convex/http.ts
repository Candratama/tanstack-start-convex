import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

// Mayar uses redirect-based verification, no webhook needed
// Payment verification happens client-side via verifyPayment action

auth.addHttpRoutes(http);

export default http;
