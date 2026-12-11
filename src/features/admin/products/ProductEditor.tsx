import { useRef, useState, type SubmitEvent } from 'react';
import {
  applyProductDetails,
  MAX_PHOTOS_PER_PRODUCT,
  NEW_PRODUCT_TONE,
  type AdminProduct,
  type ProductDetails,
} from '../../../domain/adminProduct';
import { CATEGORY_IDS, createProductId, type Category } from '../../../domain/catalog';
import { normalizeForSearch } from '../../../shared/text';
import { Icon } from '../../../ui/icons/Icon';
import { DrawerHeader } from '../common/DrawerHeader';
import type { IdGenerator, ImageReader } from '../ports';
import { PhotoManager } from './PhotoManager';
import type { UpdateProductField } from './productFieldProps';
import {
  initialProductFormValues,
  parseProductForm,
  type ProductFormField,
  type ProductFormValues,
} from './productForm';
import { ProductInfoSection } from './ProductInfoSection';
import { ProductOptionsSections } from './ProductOptionsSections';
import { ProductPricingSection } from './ProductPricingSection';

interface ProductEditorProps {
  readonly product: AdminProduct | null;
  readonly categories: readonly Category[];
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
  titleId,
  imageReader,
  idGenerator,
  onSave,
  onRemove,
  onClose,
  onNotice,
}: ProductEditorProps) {
  const defaultCategory = categories[0]?.id ?? CATEGORY_IDS[0];
  const [values, setValues] = useState<ProductFormValues>(() =>
    initialProductFormValues(product, defaultCategory),
  );
  const [photos, setPhotos] = useState<readonly string[]>(product?.photos ?? []);
  const [invalidFields, setInvalidFields] = useState<readonly ProductFormField[]>([]);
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
      setInvalidFields(parsed.error);
      const [firstInvalid] = parsed.error;
      if (firstInvalid !== undefined) fieldRefs[firstInvalid].current?.focus();
      onNotice('Preencha o nome e um preço maior que zero.');
      return;
    }
    setInvalidFields([]);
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
          isNameInvalid={invalidFields.includes('name')}
          nameRef={nameRef}
          onChange={updateField}
        />
        <ProductPricingSection
          values={values}
          isPriceInvalid={invalidFields.includes('price')}
          priceRef={priceRef}
          onChange={updateField}
        />
        <ProductOptionsSections values={values} onChange={updateField} />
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
