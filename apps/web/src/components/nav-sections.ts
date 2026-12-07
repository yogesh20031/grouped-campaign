import {
  BinocularsIcon,
  DrawingCompassIcon,
  Album02Icon,
  BrushIcon,
  Calendar03Icon,
  Chatting01Icon,
  ColorsIcon,
  DashboardSpeed01Icon,
  DashboardSquare01Icon,
  FolderVideoIcon,
  LayoutGridIcon,
  Link04Icon,
  LiveStreaming02Icon,
  Mail01Icon,
  Megaphone01Icon,
  PaintBoardIcon,
  SearchVisualIcon,
  UserGroupIcon,
  UserMultiple02Icon,
  UserSearch01Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons";

type NavIcon = typeof LayoutGridIcon;

// An item with `href` works in this app; one without is shown so the nav matches merope's Pro plan.
export type NavLink = { label: string; icon: NavIcon; href?: string };
export type NavGroup = { label: string; icon: NavIcon; children: NavLink[] };
export type NavEntry = NavLink | NavGroup;

export const isNavGroup = (entry: NavEntry): entry is NavGroup => "children" in entry;

// Same order, names and icons as Veel's current brand sidebar. The AI agent isn't an entry here: the
// sidebar shows it as its own banner.
export const BRAND_NAV: NavEntry[] = [
  { label: "Explore creators", icon: BinocularsIcon },
  { label: "Dashboard", icon: DashboardSquare01Icon },
  {
    label: "Creator's Campaign",
    icon: ColorsIcon,
    children: [
      { label: "All Campaigns", icon: LayoutGridIcon, href: "/campaigns" },
      // Not in merope: where an invited brand answers grouped-campaign invites inside the app.
      { label: "Brand Invitations", icon: Mail01Icon, href: "/invitations" },
    ],
  },
  {
    label: "Creator Directory",
    icon: UserSearch01Icon,
    children: [
      { label: "All Creators", icon: UserMultiple02Icon },
      { label: "Chat", icon: Chatting01Icon },
    ],
  },
  {
    label: "Affiliate Program",
    icon: Link04Icon,
    children: [
      { label: "Overview", icon: DashboardSpeed01Icon },
      { label: "Programs", icon: UserGroupIcon },
    ],
  },
  {
    label: "Live Commerce",
    icon: LiveStreaming02Icon,
    children: [
      { label: "Go Live", icon: LiveStreaming02Icon },
      { label: "Go Live Campaigns", icon: LayoutGridIcon },
      { label: "Live Shows", icon: Video01Icon },
    ],
  },
  {
    label: "Content",
    icon: Album02Icon,
    children: [
      { label: "Content library", icon: FolderVideoIcon },
      { label: "Calendar", icon: Calendar03Icon },
      { label: "Content Discovery", icon: SearchVisualIcon },
      { label: "Brand Toolkit", icon: PaintBoardIcon },
      { label: "Design Studio", icon: BrushIcon },
    ],
  },
  { label: "Partnership Ads", icon: Megaphone01Icon },
];

// Pinned to the bottom of the sidebar, under the main sections.
export const BRAND_NAV_FOOTER: NavLink[] = [{ label: "Explore", icon: DrawingCompassIcon }];
