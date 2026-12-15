import AdminCrudPage from '../../../components/admin/AdminCrudPage'
import { integer, optionalText, text } from '../../../components/admin/formValues'
import type { FormValues } from '../../../components/admin/types'
import { useLookup } from '../../../hooks/useLookup'
import { articleService } from '../../article/service/article-service'
import { articleImageService } from '../services/article-image-services'
import type { ArticleImage } from '../types/article-image'

function toPayload(values: FormValues) {
    return {
        articleId: integer(values, 'articleId'),
        url: text(values, 'url'),
        altText: optionalText(values, 'altText'),
        sortOrder: integer(values, 'sortOrder') || 0,
    }
}

export default function ArticleImagesPage() {
    const articles = useLookup(articleService.getAll)
    const articleName = new Map(articles.items.map(article => [article.id, article.name]))
    const nameOf = (image: ArticleImage) => articleName.get(image.articleId) ?? `Artículo ${image.articleId}`

    return (
        <AdminCrudPage<ArticleImage>
            section="Catálogo"
            resource="article-image"
            title="Imágenes de artículos"
            description="Fotografías de los kits y componentes. La de menor orden es la que se muestra primero."
            noun={{ article: 'la', name: 'imagen' }}
            load={articleImageService.getAll}
            rowKey={image => String(image.id)}
            rowName={image => `${nameOf(image)} n.º ${image.sortOrder}`}
            searchText={image => `${nameOf(image)} ${image.altText ?? ''} ${image.url}`}
            searchPlaceholder="Buscar por artículo o descripción"
            emptyText="Todavía no hay imágenes."
            columns={[
                {
                    header: 'Imagen',
                    cell: image => (
                        <img src={image.url} alt={image.altText ?? ''} loading="lazy"
                            className="size-14 rounded-md border border-line bg-page object-cover" />
                    ),
                },
                { header: 'Artículo', cell: nameOf, primary: true },
                { header: 'Texto alternativo', cell: image => image.altText || '—' },
                { header: 'Orden', cell: image => image.sortOrder, numeric: true },
            ]}
            fields={[
                { name: 'articleId', label: 'Artículo', type: 'select', required: true, options: articles.items.map(article => ({ value: String(article.id), label: article.name })) },
                { name: 'url', label: 'URL de la imagen', type: 'url', required: true, maxLength: 500, placeholder: 'https://…' },
                { name: 'altText', label: 'Texto alternativo', maxLength: 255, hint: 'Describa la imagen para las personas que usan lector de pantalla.' },
                { name: 'sortOrder', label: 'Orden', type: 'number', min: 0, hint: '0 es la primera imagen.' },
            ]}
            emptyValues={{ articleId: '', url: '', altText: '', sortOrder: '0' }}
            toValues={image => ({ articleId: String(image.articleId), url: image.url, altText: image.altText ?? '', sortOrder: String(image.sortOrder) })}
            create={values => articleImageService.create(toPayload(values))}
            update={(image, values) => articleImageService.update(image.id, toPayload(values))}
            remove={image => articleImageService.remove(image.id)}
        />
    )
}
