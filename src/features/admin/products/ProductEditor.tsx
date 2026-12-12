import { useRef, useState, type SubmitEvent } from 'react';
import {
  applyProductDetails,
  MAX_PHOTOS_PER_PRODUCT,
  NEW_PRODUCT_TONE,
  type AdminProduct,
  type ProductDetails,
} from '../../../domain/adminProduct';
import { createProductId, type Category, type CategoryId } from '../../../domain/catalog';
import { normalizeForSearch } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';
import { DrawerHeader } from '../common/DrawerHeader';
import type { IdGenerator, ImageReader } from '../ports';
import { PhotoManager } from './PhotoManager';
import { CustomFieldsEditor } from './CustomFieldsEditor';
import type { UpdateProductField } from './productFieldProps';
import {
  initialProductFormValues,
  NO_PRODUCT_FORM_ERRORS,
  parseProductForm,
  type ProductFormErrors,
  type ProductFormValues,
} from './productForm';
import { ProductInfoSection } from './ProductInfoSection';
import { ProductPackageSection } from './ProductPackageSection';
import { ProductPricingSection } from './ProductPricingSection';
import { ProductVisibilitySection } from './ProductVisibilitySection';

interface ProductEditorProps {
  readonly product: AdminProduct | null;
  readonly categories: readonly Category[];
  /** Preselected for a new product; the panel only opens the editor when a category exists. */
  readonly defaultCategoryId: CategoryId;
  readonly titleId: string;
  readonly imageReader: ImageReader;
  readonly idGenerator: IdGenerator;
  readonly onSave: (product: AdminProduct, isNew: boolean) => void;
  readonly onRemove: (product: AdminProduct) => void;
  readonly onClose: () => void;
  readonly onNotice: (message: string) => void;
}

function buildProduct(
  existing: AdminProduct | null,
  details: ProductDetails,
  photos: readonly string[],
  idGenerator: IdGenerator,
): AdminProduct {
  if (existing !== null) return applyProductDetails({ ...existing, photos }, details);
  return {
    ...details,
    id: createProductId(normalizeForSearch(details.name), idGenerator.uniqueSuffix()),
    illustration: null,
    tone: NEW_PRODUCT_TONE,
    photos,
  };
}

interface EditorTexts {
  readonly eyebrow: string;
  readonly title: string;
  readonly submitLabel: string;
}

function editorTexts(product: AdminProduct | null): EditorTexts {
  if (product === null)
    return { eyebrow: 'novo produto', title: 'Uma peça nova ✂', submitLabel: 'Criar produto' };
  return { eyebrow: 'editar produto', title: product.name, submitLabel: 'Salvar produto' };
}

export function ProductEditor({
  product,
  categories,
  defaultCategoryId,
  titleId,
  imageReader,
  idGenerator,
  onSave,
  onRemove,
  onClose,
  onNotice,
}: ProductEditorProps) {
  const [values, setValues] = useState<ProductFormValues>(() =>
    initialProductFormValues(product, defaultCategoryId),
  );
  const [photos, setPhotos] = useState<readonly string[]>(product?.photos ?? []);
  const [errors, setErrors] = useState<ProductFormErrors>(NO_PRODUCT_FORM_ERRORS);
  const fieldCountRef = useRef(values.customFields.length);
  const nameRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const fieldRefs = { name: nameRef, price: priceRef } as const;
  const texts = editorTexts(product);

  const updateField: UpdateProductField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseProductForm(values);
    if (!parsed.ok) {
      setErrors(parsed.error);
      const [firstInvalid] = parsed.error.fields;
      if (firstInvalid !== undefined) fieldRefs[firstInvalid].current?.focus();
      onNotice(
        parsed.error.fields.length > 0
          ? 'Preencha o nome e um preço maior que zero.'
          : 'Dê um rótulo a cada campo de personalização, e pelo menos duas opções às listas.',
      );
      return;
    }
    setErrors(NO_PRODUCT_FORM_ERRORS);
    onSave(buildProduct(product, parsed.value, photos, idGenerator), product === null);
  }

  return (
    <form className="editor" noValidate onSubmit={handleSubmit}>
      <DrawerHeader eyebrow={texts.eyebrow} title={texts.title} titleId={titleId} onClose={onClose} />
      <div className="gaveta-corpo">
        <section className="bloco">
          <h3>Fotos</h3>
          <p className="ajuda">
            A primeira foto é a capa na loja. Até {MAX_PHOTOS_PER_PRODUCT} fotos; prefira quadradas e com
            fundo claro.
          </p>
          <PhotoManager
            photos={photos}
            illustration={product === null ? null : product.illustration}
            tone={product === null ? NEW_PRODUCT_TONE : product.tone}
            imageReader={imageReader}
            onPhotosChange={setPhotos}
            onNotice={onNotice}
          />
        </section>
        <ProductInfoSection
          values={values}
          categories={categories}
          isNameInvalid={errors.fields.includes('name')}
          nameRef={nameRef}
          onChange={updateField}
        />
        <ProductPricingSection
          values={values}
          isPriceInvalid={errors.fields.includes('price')}
          priceRef={priceRef}
          onChange={updateField}
        />
        <ProductPackageSection values={values} onChange={updateField} />
        <CustomFieldsEditor
          fields={values.customFields}
          invalidIds={errors.customFieldIds}
          createFieldId={() => {
            fieldCountRef.current += 1;
            return `campo-${idGenerator.uniqueSuffix()}-${fieldCountRef.current}`;
          }}
          onChange={(customFields) => {
            updateField('customFields', customFields);
          }}
        />
        <ProductVisibilitySection values={values} onChange={updateField} />
      </div>
      <footer className="gaveta-pe">
        {product !== null && (
          <button
            type="button"
            className="btn btn-perigo"
            onClick={() => {
              onRemove(product);
            }}
          >
            <Icon name="trash" /> Remover
          </button>
        )}
        <span className="flex"></span>
        <button type="button" className="btn btn-claro" onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario">
          {texts.submitLabel}
        </button>
      </footer>
    </form>
  );
}
