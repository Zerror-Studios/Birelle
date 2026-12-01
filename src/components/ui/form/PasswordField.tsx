"use client";

import { useState } from "react";
import { RiEyeLine, RiEyeOffLine } from "@remixicon/react";
import TextField from "./TextField";

type PasswordFieldProps = Omit<React.ComponentProps<typeof TextField>, "type" | "suffix">;

// TextField with a show / hide toggle sitting inside it
const PasswordField = (props: PasswordFieldProps) => {
  const [shown, setShown] = useState(false);

  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      suffix={
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          // Safari / iOS: pressing the eye must not take focus from the field. On iOS that closes the keyboard,
          // the page shifts under the finger and the tap lands elsewhere; keeping focus also keeps the caret.
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShown((s) => !s)}
          className="center size-8 touch-manipulation text-ink transition-opacity hover:opacity-60"
        >
          {shown ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
        </button>
      }
    />
  );
};

export default PasswordField;
