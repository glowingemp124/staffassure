import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useDispatch } from 'react-redux';

import { handleApiError } from 'src/utils/errorHandler';
import { resizeToSquare } from 'src/utils/resize-image';

import { ROLE_LABELS } from 'src/constants/roles';
import { updateBasicInfo } from 'src/store/slices/userSlice';
import { useUploadProfilePhotoMutation, useRemoveProfilePhotoMutation } from 'src/store/api/auth-api';

import { toast } from 'src/components/snackbar';
import { UploadAvatar } from 'src/components/upload';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const PHOTO_TYPES = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] };

export function ProfilePhoto({ profile, role }) {
  const dispatch = useDispatch();
  const [uploadPhoto, { isLoading: isUploading }] = useUploadProfilePhotoMutation();
  const [removePhoto, { isLoading: isRemoving }] = useRemoveProfilePhotoMutation();

  const save = async (request, message) => {
    try {
      dispatch(updateBasicInfo(await request()));
      toast.success(message);
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleDrop = ([file]) => {
    if (file) save(async () => uploadPhoto(await resizeToSquare(file)).unwrap(), 'Photo updated');
  };

  const isBusy = isUploading || isRemoving;

  return (
    <Stack direction="row" spacing={{ xs: 2, sm: 3 }} alignItems="center" sx={{ mb: { xs: 3, sm: 4 } }}>
      <div>
        <UploadAvatar
          value={profile.photoURL}
          accept={PHOTO_TYPES}
          maxSize={MAX_PHOTO_BYTES}
          disabled={isBusy}
          onDrop={handleDrop}
          sx={{ width: { xs: 88, sm: 144 }, height: { xs: 88, sm: 144 }, '& .upload-placeholder .MuiTypography-root': { display: { xs: 'none', sm: 'block' } } }}
        />
      </div>
      <div>
        <Typography variant="h6">{profile.name}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {ROLE_LABELS[role]}
        </Typography>
        <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
          Click the circle to choose a JPG, PNG or WebP, up to 5 MB.
        </Typography>
        {profile.photoURL && (
          <Button size="small" color="error" disabled={isBusy} onClick={() => save(() => removePhoto().unwrap(), 'Photo removed')} sx={{ mt: 1, ml: { sm: -0.5 } }}>
            Remove photo
          </Button>
        )}
      </div>
    </Stack>
  );
}
