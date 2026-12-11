import { MAX_CUSTOM_FIELDS_PER_PRODUCT } from '../../../domain/customFields';
import { Icon } from '../../../ui/icons/Icon';
import { CustomFieldCard } from './CustomFieldCard';
import { newCustomFieldFormValues, type CustomFieldFormValues } from './customFieldForm';

interface CustomFieldsEditorProps {
  readonly fields: readonly CustomFieldFormValues[];
  readonly invalidIds: readonly string[];
  /** Builds an id for a new field. */
  readonly createFieldId: () => string;
  readonly onChange: (fields: readonly CustomFieldFormValues[]) => void;
}

function moveField(
  fields: readonly CustomFieldFormValues[],
  index: number,
  direction: -1 | 1,
): readonly CustomFieldFormValues[] {
  const moving = fields[index];
  const displaced = fields[index + direction];
  if (moving === undefined || displaced === undefined) return fields;
  return fields.with(index, displaced).with(index + direction, moving);
}

/** The fields the customer fills in on the product page (RF-49); none means not customizable. */
export function CustomFieldsEditor({ fields, invalidIds, createFieldId, onChange }: CustomFieldsEditorProps) {
  const canAdd = fields.length < MAX_CUSTOM_FIELDS_PER_PRODUCT;

  return (
    <section className="bloco">
      <h3>Personalização</h3>
      <p className="ajuda">
        {fields.length === 0
          ? 'Sem campos, o produto é vendido como está.'
          : 'O cliente preenche estes campos na página do produto. O valor vale para toda a quantidade e não muda o preço.'}
      </p>
      {fields.length > 0 && (
        <ol className="campos-pers">
          {fields.map((field, index) => (
            <CustomFieldCard
              key={field.id}
              values={field}
              position={index + 1}
              isFirst={index === 0}
              isLast={index === fields.length - 1}
              isInvalid={invalidIds.includes(field.id)}
              onChange={(values) => {
                onChange(fields.with(index, values));
              }}
              onMove={(direction) => {
                onChange(moveField(fields, index, direction));
              }}
              onRemove={() => {
                onChange(fields.filter((candidate) => candidate.id !== field.id));
              }}
            />
          ))}
        </ol>
      )}
      <button
        type="button"
        className="btn btn-claro"
        disabled={!canAdd}
        onClick={() => {
          onChange([...fields, newCustomFieldFormValues(createFieldId())]);
        }}
      >
        <Icon name="plus" /> Adicionar campo de personalização
      </button>
      {!canAdd && <p className="ajuda">Cada produto aceita até {MAX_CUSTOM_FIELDS_PER_PRODUCT} campos.</p>}
    </section>
  );
}
