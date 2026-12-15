import { useState } from 'react';
import { Button, Link, MenuItem, Paper, Snackbar, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Loader from '../../../components/Loader';
import ErrorBox from '../../../components/ErrorBox';
import { useAdmin } from '../context/AdminContext';
import { formatDate } from '../../../utils/format';

export default function UsersTable() {
  const { users, changeRole, removeUser, session } = useAdmin();
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  if (users.loading) return <Loader />;
  if (users.error) return <ErrorBox message={users.error} onRetry={users.reload} />;

  const confirm = async () => {
    setBusy(true);
    try {
      await removeUser(toDelete);
      setMsg(`Deleted ${toDelete.name} and all their records.`);
    } catch {
      setMsg('Some records could not be deleted. The list was reloaded; try again.');
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <TableContainer component={Paper}>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Joined</TableCell><TableCell>Role</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.data.map((u) => {
              const self = Number(u.id) === Number(session.id);
              return (
                <TableRow key={u.id} hover>
                  <TableCell><Link component={RouterLink} to={`/users/${u.id}`} underline="hover">{u.name}</Link>{self && ' (you)'}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{formatDate(u.createdAt)}</TableCell>
                  <TableCell>
                    <Tooltip title={self ? 'You cannot change your own role' : ''}>
                      <span>
                        <TextField
                          select size="small" value={u.role} disabled={self}
                          onChange={(e) => changeRole(u, e.target.value).catch(() => setMsg('Could not change the role.'))}
                          inputProps={{ 'aria-label': `role of ${u.name}` }}
                        >
                          <MenuItem value="user">user</MenuItem>
                          <MenuItem value="admin">admin</MenuItem>
                        </TextField>
                      </span>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right">
                    <Button color="error" size="small" disabled={self} onClick={() => setToDelete(u)}>Delete</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <ConfirmDialog
        open={!!toDelete} busy={busy} title={`Delete ${toDelete?.name}?`}
        message="Their favourites, wishlist, notifications, shelves (with items and sessions), achievements, reviews (with votes and reports), votes and reports they made, follows and activities are all deleted. This cannot be undone."
        onConfirm={confirm} onClose={() => setToDelete(null)}
      />
      <Snackbar open={!!msg} autoHideDuration={5000} onClose={() => setMsg('')} message={msg} />
    </>
  );
}
