import {
  Home,
  List,
  Plus,
  Settings,
  UserCheck,
  History,
  type LucideIcon,
} from "lucide-react";

export type NavigationItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
};

export type NavigationItemWithIcon = {
  title: string;
  url: string;
  icon: LucideIcon;
};

export const appItems: NavigationItemWithIcon[] = [
  {
    title: "ダッシュボード",
    url: "/",
    icon: Home,
  },
  {
    title: "トランザクション履歴",
    url: "/history",
    icon: History,
  },
  {
    title: "設定",
    url: "/setting",
    icon: Settings,
  },
];

export const mptItems: NavigationItemWithIcon[] = [
  {
    title: "一覧",
    url: "/list",
    icon: List,
  },
  {
    title: "新規作成",
    url: "/create",
    icon: Plus,
  },
  {
    title: "認証",
    url: "/authorize",
    icon: UserCheck,
  },
];

export const allItems: NavigationItem[] = [...appItems, ...mptItems];
