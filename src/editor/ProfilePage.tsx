import { TextField } from '../components/TextField.tsx';
import { useFieldErrors } from '../components/useFieldErrors.ts';
import { validateEmail, validateRequired } from '../domain/validation.ts';
import { EditorPage } from './EditorPage.tsx';
import { PictureField } from './PictureField.tsx';
import { useEditor } from './useEditor.ts';
import './ProfilePage.scss';

const FIELDS = ['firstName', 'lastName', 'email'] as const;

export function ProfilePage() {
  const { profile, saved, updateProfile, saveProfile, showToast } = useEditor();
  const { register, check, shown } = useFieldErrors(FIELDS);

  const errors = {
    firstName: validateRequired(profile.firstName),
    lastName: validateRequired(profile.lastName),
    email: validateEmail(profile.email, { optional: true }),
  };
  const unchanged = JSON.stringify(profile) === JSON.stringify(saved.profile);

  function save() {
    if (!check(errors)) return;
    showToast(saveProfile() ? 'saved' : 'save-failed');
  }

  return (
    <EditorPage
      title="Profile Details"
      intro="Add your details to create a personal touch to your profile."
      onSave={save}
      saveDisabled={unchanged}
    >
      <div className="profile-page">
        <PictureField value={profile.picture} onChange={(picture) => updateProfile({ picture })} />
        <div className="profile-page__details">
          <TextField
            ref={register('firstName')}
            inline
            label="First name*"
            autoComplete="given-name"
            placeholder="e.g. John"
            required
            value={profile.firstName}
            onChange={(e) => updateProfile({ firstName: e.target.value })}
            error={shown(errors.firstName)}
          />
          <TextField
            ref={register('lastName')}
            inline
            label="Last name*"
            autoComplete="family-name"
            placeholder="e.g. Appleseed"
            required
            value={profile.lastName}
            onChange={(e) => updateProfile({ lastName: e.target.value })}
            error={shown(errors.lastName)}
          />
          <TextField
            ref={register('email')}
            inline
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="e.g. email@example.com"
            value={profile.email}
            onChange={(e) => updateProfile({ email: e.target.value })}
            error={shown(errors.email)}
          />
        </div>
      </div>
    </EditorPage>
  );
}
