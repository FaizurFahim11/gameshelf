import { useState } from 'react';
import {
  AppBar, Avatar, Badge, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemText,
  Menu, MenuItem, Toolbar, Tooltip, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import { Link as RouterLink, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../store/themeSlice';
import { useSession } from '../hooks/useSession';
import { useFavorites } from '../hooks/useFavorites';
import { useCompare } from '../hooks/useCompare';
import { NAV_LINKS, MENU_LINKS } from '../utils/roles';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { session, role, logout } = useSession();
  const { count: favCount } = useFavorites();
  const { items: compareItems } = useCompare();
  const mode = useSelector((s) => s.theme.mode);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);
  const [anchor, setAnchor] = useState(null);

  const links = NAV_LINKS[role];
  const menuLinks = MENU_LINKS[role] || [];

  const doLogout = () => {
    setAnchor(null);
    setDrawer(false);
    logout();
    navigate('/');
  };

  const linkSx = {
    color: 'inherit', opacity: 0.8, px: 1.25, minWidth: 0,
    '&.active': { opacity: 1, bgcolor: 'action.selected' },
  };

  return (
    <AppBar position="sticky" color="default" sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Toolbar sx={{ gap: 1 }}>
        <IconButton edge="start" sx={{ display: { md: 'none' } }} onClick={() => setDrawer(true)} aria-label="open menu">
          <MenuIcon />
        </IconButton>
        <Box component={RouterLink} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'inherit', textDecoration: 'none', mr: 2 }}>
          <SportsEsportsIcon color="primary" />
          <Typography variant="h6" fontWeight={800}>GameShelf</Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1 }}>
          {links.map((l) => (
            <Button key={l.to} component={NavLink} to={l.to} end={l.to === '/'} sx={linkSx}>{l.label}</Button>
          ))}
        </Box>
        <Box sx={{ flexGrow: { xs: 1, md: 0 } }} />

        <Tooltip title="Compare">
          <IconButton component={RouterLink} to={`/compare?ids=${compareItems.map((g) => g.gameId).join(',')}`} aria-label="compare">
            <Badge badgeContent={compareItems.length} color="primary"><CompareArrowsIcon /></Badge>
          </IconButton>
        </Tooltip>
        <Tooltip title="Favourites">
          <IconButton component={RouterLink} to="/favorites" aria-label="favourites">
            <Badge badgeContent={favCount} color="error"><FavoriteIcon /></Badge>
          </IconButton>
        </Tooltip>
        {role === 'user' && <NotificationBell />}
        <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
          <IconButton onClick={() => dispatch(toggleTheme())} aria-label="toggle theme">
            {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>

        {session ? (
          <>
            <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="account menu">
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>{session.name[0]?.toUpperCase()}</Avatar>
            </IconButton>
            <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
              <Box sx={{ px: 2, py: 1 }}>
                <Typography fontWeight={600}>{session.name}</Typography>
                <Typography variant="body2" color="text.secondary">{role}</Typography>
              </Box>
              <Divider />
              {menuLinks.map((l) => (
                <MenuItem key={l.to} component={RouterLink} to={l.to} onClick={() => setAnchor(null)}>{l.label}</MenuItem>
              ))}
              <Divider />
              <MenuItem onClick={doLogout}>Log out</MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
            <Button component={RouterLink} to="/login">Log in</Button>
            <Button component={RouterLink} to="/register" variant="contained">Sign up</Button>
          </Box>
        )}
      </Toolbar>

      <Drawer open={drawer} onClose={() => setDrawer(false)}>
        <Box sx={{ width: 260 }} role="navigation" onClick={() => setDrawer(false)}>
          <Typography variant="h6" sx={{ p: 2, fontWeight: 800 }}>GameShelf</Typography>
          <Divider />
          <List>
            {[...links, ...menuLinks].map((l) => (
              <ListItemButton key={l.to} component={NavLink} to={l.to} end={l.to === '/'}>
                <ListItemText primary={l.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
          <List>
            {session ? (
              <ListItemButton onClick={doLogout}><ListItemText primary="Log out" /></ListItemButton>
            ) : (
              <>
                <ListItemButton component={RouterLink} to="/login"><ListItemText primary="Log in" /></ListItemButton>
                <ListItemButton component={RouterLink} to="/register"><ListItemText primary="Sign up" /></ListItemButton>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}
