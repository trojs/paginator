import { Arr } from '@trojs/arrays'
import { SortDirection } from './enums/sort-direction.js'
import { cleanUrl } from './clean-url.js'
import paginationSchema from './schemas/pagination-schema.js'
import paginationLinksSchema from './schemas/pagination-links-schema.js'

/**
 * Get the pagination data
 * @typedef {{ self: string|null, prev: string|null, next: string|null, first: string|null, last: string|null }} Links
 */

/**
 * Get a paginated result
 * @template [T=object]
 * @typedef {{ cursors: Links, count: number, pages: number, size: number, page: number, items: T[] }} Pagination
 */

/**
 * The paginator.
 * @template [T=object]
 */
class Paginator {
  constructor () {
    /** @type {T[]} */
    this.items = []
    this.page = 0
    this.size = 10
    /** @type {string|null} */
    this.url = null
    /** @type {string|null} */
    this.sortColumn = null
    /** @type {string|null} */
    this.sortDirection = null
    /** @type {number|null} */
    this.count = null
  }

  /**
   * Get the total of pages.
   * @returns {number}
   */
  get pages () {
    return Math.ceil(this.total / this.size)
  }

  /**
   * Get the previous page.
   * @returns {number|null}
   */
  get prev () {
    return this.page > 0 ? this.page - 1 : null
  }

  /**
   * Get the last page.
   * @returns {number}
   */
  get last () {
    return this.pages - 1
  }

  /**
   * Get the next page.
   * @returns {number|null}
   */
  get next () {
    return this.page !== null && this.end < this.total
      ? this.page + 1
      : null
  }

  /**
   * Get the start item index.
   * @returns {number}
   */
  get start () {
    return this.page * this.size
  }

  /**
   * Get the end item index.
   * @returns {number}
   */
  get end () {
    return this.start + this.size
  }

  /**
   * Get the items sorted.
   * @returns {T[]}
   */
  get sortedItems () {
    if (!this.sortColumn || !this.sortDirection) {
      return this.items
    }

    /** @type {unknown} */
    const wrapped = new Arr(this.items)
    const sorter = /** @type {{ multisort: (key: string, direction: string) => T[] }} */ (wrapped)

    return sorter.multisort(this.sortColumn, this.sortDirection)
  }

  /**
   * Get the current items.
   * @returns {T[]}
   */
  get current () {
    return this.count ? this.sortedItems : this.sortedItems.slice(this.start, this.end)
  }

  /**
   * Get the total items.
   * @returns {number}
   */
  get total () {
    return this.count ?? this.items.length
  }

  /**
   * Get the connector in the url.
   * @returns {string|null}
   */
  get connectorUrl () {
    return this.url
      && (this.url.includes('&')
        || (this.url.includes('?') && !this.url.includes('&')))
      ? '&'
      : '?'
  }

  /**
   * Get the next page url
   * @returns {string|null}
   */
  get nextPage () {
    return this.url && this.next !== null
      ? `${this.url}${this.connectorUrl}size=${this.size}&page=${this.next}`
      : null
  }

  /**
   * Get the current page url
   * @returns {string|null}
   */
  get currentPage () {
    return this.url && this.page !== null
      ? `${this.url}${this.connectorUrl}size=${this.size}&page=${this.page}`
      : null
  }

  /**
   * Get the previous page url
   * @returns {string|null}
   */
  get prevPage () {
    return this.url && this.prev !== null
      ? `${this.url}${this.connectorUrl}size=${this.size}&page=${this.prev}`
      : null
  }

  /**
   * Get the first page url
   * @returns {string|null}
   */
  get firstPage () {
    return this.url && this.total > 0
      ? `${this.url}${this.connectorUrl}size=${this.size}&page=0`
      : null
  }

  /**
   * Get the first page url
   * @returns {string|null}
   */
  get lastPage () {
    return this.url && this.total > 0
      ? `${this.url}${this.connectorUrl}size=${this.size}&page=${this.last}`
      : null
  }

  /**
   * Get the pagination data
   * @returns {Pagination<T>}
   */
  get data () {
    return {
      cursors: {
        self: this.currentPage,
        prev: this.prevPage,
        next: this.nextPage,
        first: this.firstPage,
        last: this.lastPage
      },
      count: this.total,
      pages: this.pages,
      size: this.size,
      page: this.page,
      items: this.current
    }
  }

  /**
   * Set the items
   * @param {T[]} items
   */
  setItems (items) {
    if (items === null || items.constructor.name !== 'Array') {
      throw new TypeError('items is not an array')
    }

    this.items = items
  }

  /**
   * Check if the page is valid.
   * @param {number} page
   * @returns {boolean}
   */
  isValidPage (page) {
    return (page < this.pages && page >= 0) || (page === 0 && this.pages === 0)
  }

  /**
   * Set the page
   * @param {number|null} page
   */
  setPage (page) {
    if (page !== null && page.constructor.name !== 'Number') {
      throw new TypeError('page is not a number')
    }

    if (page !== null && !this.isValidPage(page)) {
      throw new RangeError('page is not a valid number')
    }

    this.page = page || this.page
  }

  /**
   * Set the page size
   * @param {number|null} size
   */
  setSize (size) {
    if (size !== null && (size.constructor.name !== 'Number' || size < 1)) {
      throw new TypeError('size is not a valid positive number')
    }

    this.size = size || this.size
  }

  /**
   * Set the url
   * @param {string|null} url
   */
  setUrl (url) {
    if (url !== null && url.constructor.name !== 'String') {
      throw new TypeError('url is not a valid string')
    }

    this.url = url ? cleanUrl(url) : this.url
  }

  /**
   * Set the sortColumn
   * @param {string|null} sortColumn
   */
  setSortColumn (sortColumn) {
    if (sortColumn !== null && sortColumn.constructor.name !== 'String') {
      throw new TypeError('sortColumn is not a valid string')
    }

    this.sortColumn = sortColumn || this.sortColumn
  }

  /**
   * Set the sortDirection
   * @param {string|null} sortDirection
   */
  setSortDirection (sortDirection) {
    this.sortDirection = sortDirection !== null
      ? SortDirection.fromKey(sortDirection).key
      : this.sortDirection
  }

  /**
   * Set the count
   * @param {number|null} count
   */
  setCount (count) {
    if (count) {
      this.count = count
    }
  }
}

/**
 * Create Pagination with the paginator builder
 * @template [T=object]
 * @param {object} data
 * @param {T[]} data.items
 * @param {number|null=} data.page
 * @param {number|null=} data.size
 * @param {string|null=} data.url
 * @param {number|null=} data.count
 * @param {string|null=} data.sortColumn
 * @param {string|null=} data.sortDirection
 * @returns {Paginator<T>}
 */
const PaginatorBuilder = ({
  items,
  page = null,
  size = null,
  url = null,
  count = null,
  sortColumn = null,
  sortDirection = null
}) => {
  /** @type {Paginator<T>} */
  const paginator = new Paginator()

  paginator.setCount(count)
  paginator.setItems(items)
  paginator.setSize(size)
  paginator.setPage(page)
  paginator.setUrl(url)
  paginator.setSortColumn(sortColumn)
  paginator.setSortDirection(sortDirection)

  return paginator
}

export { PaginatorBuilder as Paginator, paginationSchema, paginationLinksSchema }
