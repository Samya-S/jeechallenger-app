import Image from 'next/image';

export const getMarkdownComponents = ({ postType } = {}) => {
  const externalRel =
    postType === 'sponsored'
      ? 'noopener noreferrer sponsored'
      : postType === 'guest'
        ? 'noopener noreferrer nofollow'
        : 'noopener noreferrer';

  return {
  h1: ({ children }) => {
    const text = children?.toString() || '';
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return (
      <h1 id={id} className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mt-12 mb-6 scroll-mt-24 tracking-tight">
        {children}
      </h1>
    );
  },
  h2: ({ id, children }) => {
    const text = children?.toString() || '';
    // Use passed id first, fallback to manual creation
    const generatedId = id || text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return (
      <h2 id={generatedId} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-14 mb-6 pb-4 border-b-2 border-blue-200 dark:border-blue-800 scroll-mt-24 tracking-tight">
        {children}
      </h2>
    );
  },
  h3: ({ id, children }) => {
    const text = children?.toString() || '';
    // Use passed id first, fallback to manual creation
    const generatedId = id || text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return (
      <h3 id={generatedId} className="text-2xl md:text-3xl font-bold text-blue-900 dark:text-blue-100 mt-10 mb-4 scroll-mt-24">
        {children}
      </h3>
    );
  },
  h4: ({ children }) => {
    return (
      <h4 className="text-xl font-bold text-gray-800 dark:text-gray-200 mt-8 mb-3">
        {children}
      </h4>
    );
  },
  p: ({ children }) => {
    return (
      <p className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
        {children}
      </p>
    );
  },
  ul: ({ children }) => {
    return (
      <ul className="space-y-2.5 my-6 list-disc list-outside pl-6 marker:text-blue-600 dark:marker:text-blue-400 marker:font-bold">
        {children}
      </ul>
    );
  },
  ol: ({ children }) => {
    return (
      <ol className="space-y-2.5 my-6 list-decimal list-outside pl-6 marker:text-blue-600 dark:marker:text-blue-400 marker:font-bold">
        {children}
      </ol>
    );
  },
  li: ({ children }) => {
    // Get the first child if children is an array, otherwise use children directly
    const firstChild = Array.isArray(children) ? children[0] : children;
    const text = typeof firstChild === 'string' ? firstChild : firstChild?.toString() || '';
    
    // Style for negative/error items (❌, ✖)
    if (text.includes('❌') || text.includes('✖')) {
      return (
        <li className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed list-none py-1.5">
          {children}
        </li>
      );
    }
    
    // Style for positive/success items (✅, ✓)
    if (text.includes('✅') || text.includes('✓')) {
      return (
        <li className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed list-none py-1.5">
          {children}
        </li>
      );
    }
    
    // Style for warning items (⚠️)
    if (text.includes('⚠️')) {
      return (
        <li className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed list-none py-1.5">
          {children}
        </li>
      );
    }
    
    // Default list item - inherits list style from parent (ol/ul)
    return (
      <li className="text-base md:text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
        {children}
      </li>
    );
  },
  strong: ({ children }) => {
    return (
      <strong className="font-bold text-gray-900 dark:text-white text-[1.05em]">
        {children}
      </strong>
    );
  },
  em: ({ children }) => {
    return (
      <em className="italic text-gray-800 dark:text-gray-200 font-medium">
        {children}
      </em>
    );
  },
  blockquote: ({ children }) => {
    return (
      <blockquote className="border-l-4 border-blue-500 pl-6 py-4 my-8 bg-blue-50 dark:bg-blue-900/10 rounded-r-lg text-base md:text-lg text-gray-700 dark:text-gray-300">
        {children}
      </blockquote>
    );
  },
  code: ({ children, className }) => {
    // Skip styling for KaTeX-generated code elements
    if (className?.includes('katex')) {
      return <code className={className}>{children}</code>;
    }

    // react-markdown@10 no longer provides a reliable `inline` prop.
    // Keep `code` styling inline by default; fenced blocks are already wrapped by `pre`.
    return (
      <code className={`bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm font-mono text-blue-600 dark:text-blue-400 ${className || ''}`}>
        {children}
      </code>
    );
  },
  pre: ({ children }) => {
    return (
      <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl overflow-x-auto border border-gray-200 dark:border-gray-800 my-6">
        {children}
      </pre>
    );
  },
  hr: () => {
    return <hr className="border-gray-300 dark:border-gray-800 my-10" />;
  },
  a: ({ href, children }) => {
    // Keep anchor links (TOC links) on same page
    if (href?.startsWith('#')) {
      return (
        <a href={href} className="text-blue-600 dark:text-blue-400 hover:underline font-medium transition-all">
          {children}
        </a>
      );
    }
    // Open all other links in new tab
    return (
      <a
        href={href}
        target="_blank"
        rel={externalRel}
        className="text-blue-600 dark:text-blue-400 hover:underline font-medium transition-all"
      >
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="overflow-x-auto my-8 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
      <table className="w-full border-collapse text-sm md:text-base">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-blue-600 dark:bg-blue-700">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
      {children}
    </tbody>
  ),
  tr: ({ children }) => (
    <tr className="even:bg-gray-50 dark:even:bg-gray-800/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
      {children}
    </tr>
  ),
  th: ({ children }) => (
    <th className="px-4 py-3 text-left font-semibold text-white tracking-wide whitespace-nowrap border-r border-blue-500 dark:border-blue-600 last:border-r-0">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-gray-700 dark:text-gray-300 border-r border-gray-200 dark:border-gray-800 last:border-r-0 align-middle">
      {children}
    </td>
  ),
  img: ({ src, alt }) => {
    // Handle both local and external images
    if (!src) return null;
    
    // For external images (CDN, diagrams from external sources)
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return (
        <span className="block my-8">
          <Image
            src={src}
            alt={alt || 'Blog image'}
            width={800}
            height={500}
            className="rounded-xl shadow-md w-full h-auto"
            style={{ objectFit: 'contain' }}
            unoptimized // External images need unoptimized flag
          />
          {alt && (
            <span className="block text-center text-sm text-gray-600 dark:text-gray-400 mt-2 italic">
              {alt}
            </span>
          )}
        </span>
      );
    }
    
    // For local images in /public folder
    return (
      <span className="block my-8">
        <Image
          src={src}
          alt={alt || 'Blog image'}
          width={800}
          height={500}
          className="rounded-xl shadow-md w-full h-auto"
          style={{ objectFit: 'contain' }}
        />
        {alt && (
          <span className="block text-center text-sm text-gray-600 dark:text-gray-400 mt-2 italic">
            {alt}
          </span>
        )}
      </span>
    );
  },
  };
};
