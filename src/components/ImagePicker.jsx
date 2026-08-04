import { useState, useEffect } from 'react';
import { Search, X, Image as ImageIcon, Upload } from 'lucide-react';
import '../styles/ImagePicker.css';

function ImagePicker({ onSelect, currentImage, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState('unsplash');

  const searchImages = async (query) => {
    if (!query.trim()) {
      setImages([]);
      return;
    }

    setLoading(true);
    try {
      if (selectedSource === 'unsplash') {
        await searchUnsplash(query);
      } else {
        await searchPexels(query);
      }
    } catch (error) {
      console.error('Erro ao buscar imagens:', error);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const searchUnsplash = async (query) => {
    const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
    if (!accessKey) {
      console.error('Chave de acesso Unsplash não configurada');
      alert('Configure a chave VITE_UNSPLASH_ACCESS_KEY no arquivo .env');
      return;
    }

    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query + ' food')}&per_page=20&orientation=landscape`,
      {
        headers: {
          Authorization: `Client-ID ${accessKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Erro ao buscar imagens do Unsplash');
    }

    const data = await response.json();
    setImages(data.results?.map(img => ({
      id: img.id,
      url: img.urls.regular,
      thumb: img.urls.small,
      author: img.user.name,
      source: 'Unsplash'
    })) || []);
  };

  const searchPexels = async (query) => {
    const apiKey = import.meta.env.VITE_PEXELS_API_KEY;
    if (!apiKey) {
      console.error('Chave de API Pexels não configurada');
      alert('Configure a chave VITE_PEXELS_API_KEY no arquivo .env');
      return;
    }

    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query + ' food')}&per_page=20&orientation=landscape`,
      {
        headers: {
          Authorization: apiKey
        }
      }
    );

    if (!response.ok) {
      throw new Error('Erro ao buscar imagens do Pexels');
    }

    const data = await response.json();
    setImages(data.photos?.map(img => ({
      id: img.id,
      url: img.src.large,
      thumb: img.src.medium,
      author: img.photographer,
      source: 'Pexels'
    })) || []);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchImages(searchTerm);
  };

  const handleImageSelect = (image) => {
    onSelect(image.url);
    onClose();
  };

  return (
    <div className="image-picker-overlay" onClick={onClose}>
      <div className="image-picker-modal" onClick={(e) => e.stopPropagation()}>
        <div className="image-picker-header">
          <h3>Escolher Imagem</h3>
          <button className="close-button" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="image-picker-sources">
          <button
            className={`source-tab ${selectedSource === 'unsplash' ? 'active' : ''}`}
            onClick={() => setSelectedSource('unsplash')}
          >
            Unsplash
          </button>
          <button
            className={`source-tab ${selectedSource === 'pexels' ? 'active' : ''}`}
            onClick={() => setSelectedSource('pexels')}
          >
            Pexels
          </button>
        </div>

        <form className="image-search-form" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <Search size={20} />
            <input
              type="text"
              placeholder="Pesquisar imagens... (ex: bolo de chocolate)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        <div className="image-picker-content">
          {loading && (
            <div className="loading-state">
              <p>Buscando imagens...</p>
            </div>
          )}

          {!loading && images.length === 0 && searchTerm && (
            <div className="empty-state">
              <ImageIcon size={48} />
              <p>Nenhuma imagem encontrada</p>
              <p className="empty-subtitle">Tente buscar com outros termos</p>
            </div>
          )}

          {!loading && images.length === 0 && !searchTerm && (
            <div className="empty-state">
              <ImageIcon size={48} />
              <p>Pesquise por imagens</p>
              <p className="empty-subtitle">Digite um termo de busca acima</p>
            </div>
          )}

          {!loading && images.length > 0 && (
            <div className="images-grid">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="image-item"
                  onClick={() => handleImageSelect(image)}
                >
                  <img src={image.thumb} alt={searchTerm} loading="lazy" />
                  <div className="image-overlay">
                    <p className="image-author">
                      {image.author} • {image.source}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="image-picker-footer">
          <p className="attribution-notice">
            Imagens fornecidas por {selectedSource === 'unsplash' ? 'Unsplash' : 'Pexels'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ImagePicker;
