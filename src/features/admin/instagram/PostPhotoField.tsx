import type { ChangeEvent } from 'react';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

interface PostPhotoFieldProps {
  readonly photo: string | null;
  readonly isReading: boolean;
  readonly isInvalid: boolean;
  readonly onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function PostPhotoField({ photo, isReading, isInvalid, onFileChange }: PostPhotoFieldProps) {
  return (
    <div className={classNames('campo', isInvalid && 'invalido')}>
      <span>Foto da polaroide</span>
      <label className={classNames('upload', 'upload-post', isReading && 'enviando')}>
        {photo === null ? <Icon name="camera" /> : <img src={photo} alt="Prévia da foto escolhida" />}
        <strong>{photo === null ? 'Escolher foto' : 'Trocar foto'}</strong>
        <span>quadrada fica melhor</span>
        <input
          className="sr"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          aria-invalid={isInvalid}
          onChange={onFileChange}
        />
      </label>
      {isInvalid && <small>Escolha a foto que vai na polaroide.</small>}
    </div>
  );
}
