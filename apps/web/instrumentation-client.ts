import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./sentry.shared";

// Tarayıcıdaki hatalar (kişisel veri olmadan; ayrıntı: sentry.shared.ts)
Sentry.init(sentryOptions);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
