import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { slugify, text } from '../../../components/admin/formValues'
import type { FormValues } from '../../../components/admin/types'
import { tagService } from '../services/tags-services'
import type { Tags } from '../types/tags'

/** If the slug is left empty it is generated from the name. */
function toPayload(values: FormValues) {
    const name = text(values, 'name')
    return { name, slug: slugify(text(values, 'slug') || name) }
}

export default function TagsPage() {
    return (
        <AdminCrudPage<Tags>
            section="Contenido"
            resource="tag"
            title="Etiquetas"
            description="Palabras clave para clasificar y filtrar los recursos de la biblioteca."
            noun={{ article: 'la', name: 'etiqueta' }}
            load={tagService.getAll}
            rowKey={tag => String(tag.id)}
            rowName={tag => tag.name}
            searchText={tag => `${tag.name} ${tag.slug}`}
            searchPlaceholder="Buscar etiqueta"
            emptyText="Todavía no hay etiquetas."
            columns={[
                { header: 'Nombre', cell: tag => tag.name, primary: true },
                { header: 'Slug', cell: tag => <code className="font-mono text-[13px]">{tag.slug}</code> },
            ]}
            fields={[
                { name: 'name', label: 'Nombre', required: true, maxLength: 100, placeholder: 'Por ejemplo, Energía solar' },
                { name: 'slug', label: 'Slug', maxLength: 100, placeholder: 'energia-solar', hint: 'Identificador para la URL. Si lo deja vacío, se genera a partir del nombre.' },
            ]}
            emptyValues={{ name: '', slug: '' }}
            toValues={tag => ({ name: tag.name, slug: tag.slug })}
            validate={values => toPayload(values).slug ? null : 'El nombre debe contener al menos una letra o un número.'}
            create={values => tagService.create(toPayload(values))}
            update={(tag, values) => tagService.update(tag.id, toPayload(values))}
            remove={tag => tagService.remove(tag.id)}
            deleteWarning="Se quitará de todos los recursos que la usen."
        />
    )
}
