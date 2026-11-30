"use client";

import { useEmailConfirmPage } from "@zcom/storefront-kit/client";
import NoticePage from "@/components/sections/notice/NoticePage";
import Button from "@/components/ui/Button";
import { confirmPageCopy } from "@/lib/consent";

// The kit reads the token once, strips it from the address bar and confirms once; a retry reuses it
const EmailConfirm = () => {
  const { state, retry } = useEmailConfirmPage();
  const copy = confirmPageCopy(state);
  const working = state === "working";

  return (
    <NoticePage eyebrow="Emails" title={copy.title} action={working ? undefined : { href: "/collections/all", label: "Back to the shop" }}>
      <div aria-live="polite" aria-busy={working}>
        <p>{copy.body}</p>
        {copy.canRetry && (
          <Button onClick={retry} className="mt-8">
            Try again
          </Button>
        )}
      </div>
    </NoticePage>
  );
};

export default EmailConfirm;
