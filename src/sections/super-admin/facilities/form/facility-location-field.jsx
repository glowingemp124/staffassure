import { useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';

import { useDebounce } from 'src/hooks/use-debounce';

import { useSearchPlacesQuery } from 'src/store/api/super-admin-api';

import { Iconify } from 'src/components/iconify';
import { LocationMap } from 'src/components/location-map';

const MIN_SEARCH_LENGTH = 3;

/** Address search that places a pin, which can then be moved to the exact spot. Fills `address` and `location`. */
export function FacilityLocationField() {
  const { watch, setValue, formState } = useFormContext();
  const { errors, isSubmitted } = formState;
  const [address, location] = watch(['address', 'location']);

  const keyword = useDebounce(address.trim(), 300);
  const isSearchable = !location && keyword.length >= MIN_SEARCH_LENGTH;
  const { currentData: places = [], isFetching } = useSearchPlacesQuery(keyword, { skip: !isSearchable });

  const update = (nextAddress, nextLocation) => {
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    setValue('address', nextAddress, options);
    setValue('location', nextLocation, options);
  };

  const error = errors.address ?? errors.location;

  return (
    <Stack spacing={1.5} sx={{ gridColumn: '1 / -1' }}>
      <Autocomplete
        freeSolo
        autoHighlight
        value={null}
        inputValue={address}
        options={isSearchable ? places : []}
        loading={isSearchable && isFetching}
        loadingText="Searching…"
        filterOptions={(options) => options}
        getOptionLabel={(place) => place.address ?? place}
        onInputChange={(event, value, reason) => ['input', 'clear'].includes(reason) && update(value, null)}
        onChange={(event, place) => place?.location && update(place.address, place.location)}
        renderOption={({ key, ...props }, place) => (
          <Box key={key} component="li" {...props} sx={{ gap: 1 }}>
            <Iconify icon="solar:map-point-bold" sx={{ flexShrink: 0, color: 'text.disabled' }} />
            {place.address}
          </Box>
        )}
        renderInput={(params) => (
          <TextField {...params} name="address" label="Street address, city and state" error={!!error} helperText={error?.message ?? (location ? undefined : 'Type the address, then choose it from the list.')} />
        )}
      />

      {location && (
        <div>
          <LocationMap location={location} onChange={(next) => setValue('location', next, { shouldDirty: true })} />
          <Typography variant="caption" component="p" sx={{ mt: 0.75, color: 'text.secondary' }}>
            Drag the pin or click the map to mark the exact spot. {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
          </Typography>
        </div>
      )}
    </Stack>
  );
}
