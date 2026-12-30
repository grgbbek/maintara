import { SidebarAction, SidebarSection } from '@/types/sidebar'
import {
  ArrowRightIcon,
  AudioLinesIcon,
  BookOpenIcon,
  BotIcon,
  FolderIcon,
  GalleryVerticalEndIcon,
  Import,
  LayoutPanelTop,
  MapIcon,
  PieChartIcon,
  Plus,
  Settings2Icon,
  StickyNotes,
  TerminalIcon,
  TerminalSquareIcon,
  Trash2Icon,
} from 'lucide-react'

// Build actions per item, so each one can have a different menu
const projectActions = (url: string): SidebarAction[] => [
  { label: 'View project', icon: <FolderIcon />, href: url },
  { label: 'Share project', icon: <ArrowRightIcon />, id: 'share-project' },
  {
    label: 'Delete project',
    icon: <Trash2Icon />,
    id: 'delete-project',
    variant: 'destructive',
    separatorBefore: true,
  },
]

const sections: SidebarSection[] = [
  {
    label: 'Platform',
    items: [
      {
        title: 'Dashboard',
        url: '/dashboard',
        icon: <LayoutPanelTop />,
      },
      {
        title: 'Posts',
        url: '/posts',
        icon: <StickyNotes />,
        actions: [
          { label: 'New Post', icon: <Plus />, href: '/posts/new' },
          { label: 'Import Posts', icon: <Import />, href: '/posts' },
        ],
      },
      {
        title: 'Playground',
        url: '#',
        icon: <TerminalSquareIcon />,
        items: [
          {
            title: 'History',
            url: '#',
          },
          {
            title: 'Starred',
            url: '#',
          },
          {
            title: 'Settings',
            url: '#',
          },
        ],
      },
      {
        title: 'Models',
        url: '#',
        icon: <BotIcon />,
        items: [
          {
            title: 'Genesis',
            url: '#',
          },
          {
            title: 'Explorer',
            url: '#',
          },
          {
            title: 'Quantum',
            url: '#',
          },
        ],
      },
      {
        title: 'Documentation',
        url: '#',
        icon: <BookOpenIcon />,
        items: [
          {
            title: 'Introduction',
            url: '#',
          },
          {
            title: 'Get Started',
            url: '#',
          },
          {
            title: 'Tutorials',
            url: '#',
          },
          {
            title: 'Changelog',
            url: '#',
          },
        ],
      },
      {
        title: 'Settings',
        url: '#',
        icon: <Settings2Icon />,
        items: [
          {
            title: 'General',
            url: '#',
          },
          {
            title: 'Team',
            url: '#',
          },
          {
            title: 'Billing',
            url: '#',
          },
          {
            title: 'Limits',
            url: '#',
          },
        ],
      },
    ],
  },
  {
    label: 'Projects',
    hideWhenCollapsed: true,
    items: [
      {
        title: 'Posts',
        url: '/posts',
        icon: <StickyNotes />,
        actions: [
          { label: 'New Post', icon: <Plus />, href: '/posts/new' },
          { label: 'Import Posts', icon: <Import />, href: '/posts' },
        ],
      },
      {
        title: 'Sales & Marketing',
        url: '#',
        icon: <PieChartIcon />,
        actions: projectActions('/sales'),
      },
      {
        title: 'Travel',
        url: '#',
        icon: <MapIcon />,
        actions: projectActions('/travel'),
        inMore: true,
      },
    ],
  },
]

export const SIDEBAR_DATA = {
  teams: [
    {
      name: 'Acme Inc',
      logo: <GalleryVerticalEndIcon />,
      plan: 'Enterprise',
    },
    {
      name: 'Acme Corp.',
      logo: <AudioLinesIcon />,
      plan: 'Startup',
    },
    {
      name: 'Evil Corp.',
      logo: <TerminalIcon />,
      plan: 'Free',
    },
  ],
  sections,
}
