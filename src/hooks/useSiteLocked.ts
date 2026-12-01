import { useSyncExternalStore } from "react";
import { isSiteLocked, subscribeSiteLocked } from "@/lib/tab-access";

/** Whether the pre-launch gate is showing (the home hero's password card). Always false on the server. */
export const useSiteLocked = () => useSyncExternalStore(subscribeSiteLocked, isSiteLocked, () => false);
