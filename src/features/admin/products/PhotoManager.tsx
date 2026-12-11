import { useState, type DragEvent } from 'react';
import {
  MAX_PHOTOS_PER_PRODUCT,
  moveToCover,
  remainingPhotoSlots,
  removePhoto,
} from '../../../domain/adminProduct';
import type { IllustrationName } from '../../../domain/illustration';
import { userErrorMessage } from '../../../shared/errors';
import { pluralize } from '../../../shared/text';
import { classNames } from '../../../ui/classNames';
import { Icon } from '../../../ui/icons/Icon';
import { Illustration } from '../../../ui/illustrations/Illustration';
import type { ImageReader } from '../ports';

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

type PhotosUpdate = (current: readonly string[]) => readonly string[];

interface PhotoManagerProps {
  readonly photos: readonly string[];
  readonly illustration: IllustrationName | null;
  readonly tone: string;
  readonly imageReader: ImageReader;
  readonly onPhotosChange: (update: PhotosUpdate) => void;
  readonly onNotice: (message: string) => void;
}

function isImage(file: File): boolean {
  return file.type.startsWith('image/');
}

export function PhotoManager({
  photos,
  illustration,
  tone,
  imageReader,
  onPhotosChange,
  onNotice,
}: PhotoManagerProps) {
  const [isReading, setIsReading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  async function addFiles(files: readonly File[]) {
    const images = files.filter(isImage);
    if (images.length === 0) {
      onNotice('Escolha arquivos de imagem (JPG, PNG ou WEBP).');
      return;
    }
    const slots = remainingPhotoSlots(photos);
    if (images.length > slots) onNotice(`Cabem só mais ${slots} fotos neste produto.`);
    const accepted = images.slice(0, slots);

    setIsReading(true);
    const results = await Promise.allSettled(accepted.map((file) => imageReader.read(file, 'products')));
    setIsReading(false);

    const added = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
    const failedIndex = results.findIndex((result) => result.status === 'rejected');
    if (added.length > 0) {
      onPhotosChange((current) => [...current, ...added].slice(0, MAX_PHOTOS_PER_PRODUCT));
      onNotice(`${pluralize(added.length, 'foto adicionada', 'fotos adicionadas')}. Não esqueça de salvar.`);
      return;
    }
    const failedResult = results[failedIndex];
    const failedFile = accepted[failedIndex];
    if (failedResult?.status === 'rejected' && failedFile !== undefined) {
      onNotice(userErrorMessage(failedResult.reason, `Não consegui ler “${failedFile.name}”.`));
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    void addFiles(Array.from(event.dataTransfer.files));
  }

  const showsProvisional = photos.length === 0 && illustration !== null;

  return (
    <div className="fotos">
      {showsProvisional && (
        <figure className="foto foto-ilu" style={{ '--tom': tone }}>
          <Illustration name={illustration} />
          <span className="foto-selo mao">provisória</span>
        </figure>
      )}
      {photos.map((photo, photoIndex) => (
        <figure key={photo} className="foto">
          <img src={photo} alt={`Foto ${photoIndex + 1} do produto`} />
          {photoIndex === 0 && <span className="foto-selo mao">capa</span>}
          <div className="foto-acoes">
            {photoIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  onPhotosChange((current) => moveToCover(current, photoIndex));
                }}
              >
                Usar como capa
              </button>
            )}
            <button
              type="button"
              className="foto-x"
              aria-label={`Remover foto ${photoIndex + 1}`}
              onClick={() => {
                onPhotosChange((current) => removePhoto(current, photoIndex));
              }}
            >
              <Icon name="close" />
            </button>
          </div>
        </figure>
      ))}
      {remainingPhotoSlots(photos) > 0 && (
        <label
          className={classNames('upload', isDragging && 'arrastando', isReading && 'enviando')}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            multiple
            hidden
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = '';
              void addFiles(files);
            }}
          />
          <Icon name="camera" />
          <strong>Adicionar fotos</strong>
          <span>arraste aqui ou clique</span>
        </label>
      )}
    </div>
  );
}
