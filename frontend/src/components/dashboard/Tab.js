"use client";

import Account from "./Account";
import Media from "./Media";
import Messages from "./Messages";
import Resource from "./Resource";
import Singleton from "./Singleton";

export default function Tab({ name }) {
  if (name === "media") return <Media />;
  if (name === "messages") return <Messages />;
  if (name === "account") return <Account />;
  if (name === "content" || name === "settings") return <Singleton key={name} name={name} />;
  return <Resource key={name} name={name} />;
}
