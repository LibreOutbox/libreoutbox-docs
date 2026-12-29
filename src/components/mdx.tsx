import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { File, Files, Folder } from "fumadocs-ui/components/files";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { TypeTable } from "fumadocs-ui/components/type-table";
import defaultMdxComponents from "fumadocs-ui/mdx";
import {
  Ban,
  BookOpen,
  Bot,
  Braces,
  Building,
  Code,
  Contact,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  Megaphone,
  MousePointerClick,
  Plug,
  PlugZap,
  Rocket,
  Send,
  Server,
  SquareTerminal,
  Users,
  UsersRound,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";

import { CommunityLink, CommunityLinks } from "@/components/community";
import { Mermaid } from "@/components/mermaid";
import { StarButton } from "@/components/star-button";

/** Icons for <Card icon={...}>; add new ones here before using them in content. */
const cardIcons = {
  Ban,
  BookOpen,
  Bot,
  Braces,
  Building,
  Code,
  Contact,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  Megaphone,
  MousePointerClick,
  Plug,
  PlugZap,
  Rocket,
  Send,
  Server,
  SquareTerminal,
  Users,
  UsersRound,
  Webhook,
  Workflow,
  Zap,
};

/** The components every page can use without importing them. */
export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    img: (props: ComponentProps<"img">) => (
      <ImageZoom {...(props as ComponentProps<typeof ImageZoom>)} />
    ),
    ...cardIcons,
    Accordion,
    Accordions,
    CommunityLink,
    CommunityLinks,
    File,
    Files,
    Folder,
    Mermaid,
    StarButton,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
