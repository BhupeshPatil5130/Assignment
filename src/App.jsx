import { useEffect, useMemo, useState } from 'react'
 
function App() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortOption, setSortOption] = useState('relevance')

  useEffect(() => {
    let isMounted = true
    async function fetchProducts() {
      setIsLoading(true)
      setErrorMessage('')
      try {
        const response = await fetch('https://fakestoreapi.com/products')
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }
        const data = await response.json()
        if (isMounted) {
          setProducts(data)
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage('Unable to load products. Please try again later.')
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }
    fetchProducts()
    return () => {
      isMounted = false
    }
  }, [])

  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category))
    return ['All', ...Array.from(unique)]
  }, [products])

  const visibleProducts = useMemo(() => {
    let list = [...products]

    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter((p) => p.title.toLowerCase().includes(q))
    }

    switch (sortOption) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        list.sort((a, b) => b.price - a.price)
        break
      case 'title-asc':
        list.sort((a, b) => a.title.localeCompare(b.title))
        break
      case 'title-desc':
        list.sort((a, b) => b.title.localeCompare(a.title))
        break
      default:
        break
    }
    return list
  }, [products, searchQuery, selectedCategory, sortOption])

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h1 className="text-xl font-semibold tracking-tight">
              E‑commerce Product Listing
            </h1>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 md:w-2/3">
              <div className="relative">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by title..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  type="text"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title-asc">Title: A → Z</option>
                <option value="title-desc">Title: Z → A</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl border border-gray-200 bg-white p-4"
              >
                <div className="mb-4 h-40 w-full rounded-lg bg-gray-200" />
                <div className="h-4 w-3/4 rounded bg-gray-200 mb-2" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {errorMessage}
          </div>
        ) : (
          <>
            {visibleProducts.length === 0 ? (
              <div className="rounded-lg border border-gray-200 bg-white p-6 text-center">
                <p className="text-gray-700">
                  No products found. Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-center justify-center bg-white p-4">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-40 w-40 object-contain transition-transform duration-200 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="border-t border-gray-100 p-4">
                      <h2 className="mb-2 line-clamp-2 min-h-[3rem] text-sm font-medium text-gray-900">
                        {product.title}
                      </h2>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-semibold text-blue-700">
                          ${product.price.toFixed(2)}
                        </span>
                        <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                          {product.category}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

     
    </div>
  )
}

export default App
