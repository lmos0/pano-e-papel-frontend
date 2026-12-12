import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { MAX_INSTAGRAM_CAPTION_LENGTH, normalizeInstagramUrl } from '../../../domain/instagram';
import { classNames } from '../../../ui/classNames';
import type { InstagramPostDraft } from '../controllers/instagramController';
import type { ImageReader } from '../ports';
import { PostPhotoField } from './PostPhotoField';

const POST_FIELDS = ['url', 'photo', 'caption'] as const;
type PostField = (typeof POST_FIELDS)[number];

const URL_ERROR = 'Cole o link de um post público, como https://www.instagram.com/p/…';
const CAPTION_ERROR = 'Escreva a legenda da polaroide.';

interface InstagramPostDialogProps {
  readonly titleId: string;
  readonly imageReader: ImageReader;
  readonly onCancel: () => void;
  readonly onAdd: (draft: InstagramPostDraft) => void;
}

/** RF-58: the post is registered by hand, with its link, a photo and a short caption. */
export function InstagramPostDialog({ titleId, imageReader, onCancel, onAdd }: InstagramPostDialogProps) {
  const [url, setUrl] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [invalidFields, setInvalidFields] = useState<readonly PostField[]>([]);

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const [file] = event.target.files ?? [];
    if (file === undefined) return;
    setIsReading(true);
    const read = await imageReader.read(file, 'instagram').then(
      (dataUrl) => dataUrl,
      () => null,
    );
    setIsReading(false);
    setPhoto(read);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUrl = normalizeInstagramUrl(url);
    const trimmedCaption = caption.trim();
    const isValidByField: Readonly<Record<PostField, boolean>> = {
      url: normalizedUrl.ok,
      photo: photo !== null,
      caption: trimmedCaption !== '',
    };
    setInvalidFields(POST_FIELDS.filter((field) => !isValidByField[field]));
    if (!normalizedUrl.ok || photo === null || trimmedCaption === '') return;
    onAdd({ url: normalizedUrl.value, photo, caption: trimmedCaption });
  }

  const isInvalid = (field: PostField) => invalidFields.includes(field);

  return (
    <form noValidate onSubmit={handleSubmit}>
      <p className="mao gaveta-sobre">instagram</p>
      <h2 id={titleId}>Adicionar post</h2>
      <p className="ajuda">O post aparece na home como uma polaroide que leva até ele no Instagram.</p>
      <label className={classNames('campo', isInvalid('url') && 'invalido')}>
        <span>Link do post</span>
        <input
          type="url"
          inputMode="url"
          placeholder="https://www.instagram.com/p/…"
          value={url}
          aria-invalid={isInvalid('url')}
          aria-describedby={isInvalid('url') ? `${titleId}-url` : undefined}
          onChange={(event) => {
            setUrl(event.target.value);
          }}
        />
        {isInvalid('url') && <small id={`${titleId}-url`}>{URL_ERROR}</small>}
      </label>
      <PostPhotoField
        photo={photo}
        isReading={isReading}
        isInvalid={isInvalid('photo')}
        onFileChange={(event) => {
          void handlePhotoChange(event);
        }}
      />
      <label className={classNames('campo', isInvalid('caption') && 'invalido')}>
        <span>
          Legenda{' '}
          <small>
            ({caption.length}/{MAX_INSTAGRAM_CAPTION_LENGTH})
          </small>
        </span>
        <input
          maxLength={MAX_INSTAGRAM_CAPTION_LENGTH}
          placeholder="Ex.: Fadinhas de papel para a festa da Lia"
          value={caption}
          aria-invalid={isInvalid('caption')}
          onChange={(event) => {
            setCaption(event.target.value);
          }}
        />
        {isInvalid('caption') && <small>{CAPTION_ERROR}</small>}
      </label>
      <div className="modal-acoes">
        <button type="button" className="btn btn-claro" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={isReading}>
          Adicionar post
        </button>
      </div>
    </form>
  );
}
