export const FALLBACK_WALLPAPER =
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2064&auto=format&fit=crop";

export const wallpapersList = [
  {
    id: 1,
    name: "Night Pine Lake",
    category: "Nature",
    accent: "from-cyan-300 to-indigo-400",
    overlay: "from-[#04050c]/75 via-[#04050c]/55 to-[#04050c]/85",
    thumbnail:
      "https://images.pexels.com/photos/1624496/pexels-photo-1624496.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/1624496/pexels-photo-1624496.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 2,
    name: "Sunset Valley",
    category: "Nature",
    accent: "from-amber-300 to-fuchsia-400",
    overlay: "from-[#04050c]/75 via-[#04050c]/55 to-[#04050c]/85",
    thumbnail:
      "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 3,
    name: "Starry Mountains",
    category: "Night",
    accent: "from-indigo-300 to-cyan-300",
    overlay: "from-[#04050c]/70 via-[#04050c]/50 to-[#04050c]/80",
    thumbnail:
      "https://images.pexels.com/photos/1624438/pexels-photo-1624438.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/1624438/pexels-photo-1624438.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 4,
    name: "Dark Forest Night",
    category: "Nature",
    accent: "from-emerald-300 to-cyan-400",
    overlay: "from-[#04050c]/75 via-[#04050c]/55 to-[#04050c]/85",
    thumbnail:
      "https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 5,
    name: "Cyber Neon Horizon",
    category: "Cyber",
    accent: "from-cyan-300 to-fuchsia-400",
    overlay: "from-[#04050c]/70 via-[#04050c]/50 to-[#04050c]/85",
    thumbnail:
      "https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 6,
    name: "Deep Space Nebula",
    category: "Space",
    accent: "from-fuchsia-300 to-indigo-400",
    overlay: "from-[#04050c]/70 via-[#04050c]/45 to-[#04050c]/80",
    thumbnail:
      "https://images.pexels.com/photos/998641/pexels-photo-998641.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/998641/pexels-photo-998641.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 7,
    name: "Midnight City Rain",
    category: "Cyber",
    accent: "from-sky-300 to-fuchsia-400",
    overlay: "from-[#04050c]/75 via-[#04050c]/55 to-[#04050c]/85",
    thumbnail:
      "https://images.pexels.com/photos/2387793/pexels-photo-2387793.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/2387793/pexels-photo-2387793.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
  {
    id: 8,
    name: "Obsidian Minimal",
    category: "Minimal",
    accent: "from-cyan-300 via-indigo-400 to-fuchsia-400",
    overlay: "from-[#04050c]/85 via-[#04050c]/75 to-[#04050c]/92",
    thumbnail:
      "https://images.pexels.com/photos/7130560/pexels-photo-7130560.jpeg?auto=compress&cs=tinysrgb&w=400",
    url: "https://images.pexels.com/photos/7130560/pexels-photo-7130560.jpeg?auto=compress&cs=tinysrgb&w=1920",
  },
];

export function getWallpaperByUrl(url) {
  return (
    wallpapersList.find((w) => w.url === url || w.thumbnail === url) ||
    wallpapersList[0]
  );
}