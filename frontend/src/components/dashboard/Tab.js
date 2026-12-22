"use client";

import Account from "./Account";
import Media from "./Media";
import Messages from "./Messages";
import Resource from "./Resource";
import { SECTIONS } from "./schemas";
import Section from "./Section";
import Settings from "./Settings";

export default function Tab({ name }) {
  if (name === "media") return <Media />;
  if (name === "messages") return <Messages />;
  if (name === "account") return <Account />;
  if (name === "settings") return <Settings />;
  if (SECTIONS[name]) return <Section key={name} name={name} />;
  return <Resource key={name} name={name} />;
}
