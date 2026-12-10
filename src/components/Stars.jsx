import { Rating } from '@mui/material';

// Read-only when onChange is not given.
export default function Stars({ value, onChange, size = 'small', ...rest }) {
  return (
    <Rating
      value={Number(value) || 0}
      precision={onChange ? 1 : 0.1}
      readOnly={!onChange}
      size={size}
      onChange={onChange ? (_, v) => onChange(v || 0) : undefined}
      {...rest}
    />
  );
}
