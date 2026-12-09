export const getRole = (session) => (session ? session.role : 'guest');

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'user' ? '/feed' : '/');

// Built from the Step 1 roles-and-actions table.
export const NAV_LINKS = {
  guest: [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Search' },
    { to: '/genres', label: 'Genres' },
    { to: '/upcoming', label: 'Upcoming' },
    { to: '/favorites', label: 'Favourites' },
  ],
  user: [
    { to: '/feed', label: 'Feed' },
    { to: '/search', label: 'Search' },
    { to: '/advanced-search', label: 'Advanced' },
    { to: '/upcoming', label: 'Upcoming' },
    { to: '/shelves', label: 'Shelves' },
    { to: '/planner', label: 'Planner' },
    { to: '/stats', label: 'Stats' },
  ],
  admin: [
    { to: '/admin', label: 'Admin' },
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Search' },
    { to: '/advanced-search', label: 'Advanced' },
    { to: '/upcoming', label: 'Upcoming' },
  ],
};

export const MENU_LINKS = {
  user: [
    { to: '/profile', label: 'Profile' },
    { to: '/favorites', label: 'Favourites' },
    { to: '/wishlist', label: 'Wishlist' },
    { to: '/genres', label: 'Genres' },
  ],
  admin: [
    { to: '/profile', label: 'Profile' },
    { to: '/favorites', label: 'Favourites' },
    { to: '/genres', label: 'Genres' },
  ],
};
