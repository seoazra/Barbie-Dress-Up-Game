document.addEventListener('DOMContentLoaded', () => {
    const aksesuarListesi = document.getElementById('aksesuar-listesi');
    const giydirmeAlani = document.getElementById('giydirme-alani');
    const copKovasi = document.getElementById('cop-kovasi');
    const bebekSecimKutulari = document.querySelectorAll('.bebek-secim-kutusu');
    const muzikPlayer = document.getElementById('muzik-player');
    const sarkiItems = document.querySelectorAll('.sarki-item');
    
    let aktifOge = null; // Şu anda etkileşimde olunan öge (konteyner)
    let ofsetX, ofsetY; // Fare ile öge arasındaki fark (Sürükleme için)
    let boyutlandirmaYapiliyor = false; // Boyutlandırma modunda mıyız?
    let copKovasiUstunde = false; // Çöp kovasının üzerinde mi?
    let mevcutBebekKonteyner = null; // Şu anki bebek konteyneri
    let aktifSarki = null; // Şu anda çalan şarkı

    // --- 0. Bebeği Sürükleme ve Boyutlandırma için Konteynere Al ---
    
    function bebekOlustur(bebekSrc) {
        // Eğer önceki bebek konteyneri varsa, onu kaldır
        if (mevcutBebekKonteyner) {
            mevcutBebekKonteyner.remove();
        }
        
        // Yeni bebek resmini oluştur
        const yeniBebek = document.createElement('img');
        yeniBebek.id = 'bebek';
        yeniBebek.src = bebekSrc;
        yeniBebek.alt = 'Barbie Bebek';
        
        // Bebeği bir konteynere al
        const bebekKonteyner = document.createElement('div');
        bebekKonteyner.classList.add('giydirilmis-konteyner');
        bebekKonteyner.style.width = '400px'; // Başlangıç boyutu
        bebekKonteyner.style.height = '500px'; // Başlangıç yüksekliği
        bebekKonteyner.style.top = '50px';
        bebekKonteyner.style.left = '200px';
        bebekKonteyner.style.zIndex = '5'; // Kıyafetlerin arkasında kalmalı
        
        // Bebeği konteynere ekle
        bebekKonteyner.appendChild(yeniBebek);
        giydirmeAlani.insertBefore(bebekKonteyner, copKovasi);
        
        // Bebeğin pointer-events'ini kaldır (artık konteyner tıklanacak)
        yeniBebek.style.pointerEvents = 'none';
        
        // Boyutlandırma tutamacını ekle
        const bebekTutamac = document.createElement('div');
        bebekTutamac.classList.add('resize-handle');
        bebekKonteyner.appendChild(bebekTutamac);
        
        mevcutBebekKonteyner = bebekKonteyner;
    }
    
    // İlk bebeği oluştur (varsayılan: bebek.png - aktif olan)
    const aktifKutu = document.querySelector('.bebek-secim-kutusu.aktif');
    if (aktifKutu) {
        const ilkBebekSrc = aktifKutu.getAttribute('data-bebek');
        bebekOlustur(ilkBebekSrc);
    }
    
    // --- 0.5. Bebek Seçme Fonksiyonu ---
    
    bebekSecimKutulari.forEach((kutu) => {
        kutu.addEventListener('click', () => {
            // Tüm kutulardan aktif sınıfını kaldır
            bebekSecimKutulari.forEach(k => k.classList.remove('aktif'));
            
            // Tıklanan kutuyu aktif yap
            kutu.classList.add('aktif');
            
            // Seçilen bebeği yükle
            const bebekSrc = kutu.getAttribute('data-bebek');
            bebekOlustur(bebekSrc);
        });
    });

    // --- 1. Kıyafetleri Klonlama ve Giydirme Alanına Ekleme ---
    
    aksesuarListesi.addEventListener('click', (e) => {
        // Tıklanan öge `.suruklenebilir` sınıflı bir resim mi?
        if (e.target.tagName === 'IMG' && e.target.classList.contains('suruklenebilir')) {
            
            // a) Ana Konteyneri (Sürükleme/Boyutlandırma Çerçevesini) oluştur
            const konteyner = document.createElement('div');
            konteyner.classList.add('giydirilmis-konteyner'); 
            konteyner.style.width = '150px'; // Başlangıç boyutu
            konteyner.style.height = '150px'; // Başlangıç yüksekliği
            konteyner.style.top = '100px'; 
            konteyner.style.left = '100px';

            // b) Klonlanan Resmi Konteynerin içine koy
            const yeniOge = e.target.cloneNode(true);
            yeniOge.classList.add('giydirilmis-resim'); 
            yeniOge.classList.remove('suruklenebilir');
            konteyner.appendChild(yeniOge);
            
            // c) Boyutlandırma tutamacını ekle
            const tutamac = document.createElement('div');
            tutamac.classList.add('resize-handle'); 
            konteyner.appendChild(tutamac);

            // d) Giydirme alanına ekle
            giydirmeAlani.appendChild(konteyner);
        }
    });


    // --- 2. Sürükleme ve Boyutlandırma Başlangıcı (mousedown / touchstart) ---

    function baslangicIsleyici(clientX, clientY, hedef) {
        // 1. Boyutlandırma Tutamacına mı Tıklandı?
        if (hedef.classList && hedef.classList.contains('resize-handle')) {
            boyutlandirmaYapiliyor = true;
            aktifOge = hedef.parentElement; // Tutamacın ebeveyni (konteyner)
            return;
        }

        // 2. Kıyafet Konteynerine mi Tıklandı? (Sürükleme)
        if (hedef.classList && hedef.classList.contains('giydirilmis-konteyner')) {
            aktifOge = hedef;
            aktifOge.style.cursor = 'grabbing';
            aktifOge.style.zIndex = 100; // En üste getir

            // Ofset hesaplaması (Sürükleme için)
            ofsetX = clientX - aktifOge.getBoundingClientRect().left;
            ofsetY = clientY - aktifOge.getBoundingClientRect().top;
        }
    }

    giydirmeAlani.addEventListener('mousedown', (e) => {
        // Metin seçilmesini engelle
        e.preventDefault(); 
        baslangicIsleyici(e.clientX, e.clientY, e.target);
    });

    giydirmeAlani.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        const t = e.touches[0];
        // Sayfanın kaymasını engelle
        e.preventDefault();
        baslangicIsleyici(t.clientX, t.clientY, e.target);
    }, { passive: false });

    // --- 3. Hareket Etme (mousemove / touchmove) ---

    function hareketIsleyici(clientX, clientY) {
        if (!aktifOge) return; 

        if (boyutlandirmaYapiliyor) {
            // Boyutlandırma Mantığı
            
            // Farenin konumuna göre yeni genişlik ve yüksekliği hesapla
            // Boyutlandırma, konteynerin sol üst köşesinden başlar.
            const yeniGenislik = clientX - aktifOge.getBoundingClientRect().left;
            const yeniYukseklik = clientY - aktifOge.getBoundingClientRect().top;
            
            // Minimum boyut kontrolü
            if (yeniGenislik > 50) {
                aktifOge.style.width = `${yeniGenislik}px`;
            }
            if (yeniYukseklik > 50) {
                 // Not: Resmin en-boy oranını korumak için, CSS'te 'height: auto;' kullanabilir veya
                 // sadece genişliği ayarlayıp yüksekliği hesaplatabilirsiniz. Bu kodda
                 // orantılı büyütme yapılmaz, serbest büyütme/küçültme yapılır.
                 aktifOge.style.height = `${yeniYukseklik}px`;
            }

        } else {
            // Sürükleme Mantığı
            const yeniLeft = clientX - giydirmeAlani.getBoundingClientRect().left - ofsetX;
            const yeniTop = clientY - giydirmeAlani.getBoundingClientRect().top - ofsetY;

            aktifOge.style.left = `${yeniLeft}px`;
            aktifOge.style.top = `${yeniTop}px`;
            
            // Çöp kovasının üzerinde mi kontrol et
            const copKovasiRect = copKovasi.getBoundingClientRect();
            const mouseX = clientX;
            const mouseY = clientY;
            
            const ustundeMi = mouseX >= copKovasiRect.left && 
                             mouseX <= copKovasiRect.right &&
                             mouseY >= copKovasiRect.top && 
                             mouseY <= copKovasiRect.bottom;
            
            if (ustundeMi && !copKovasiUstunde) {
                copKovasiUstunde = true;
                aktifOge.classList.add('cop-kovasi-ustunde');
                copKovasi.style.backgroundColor = '#ffb6c1'; /* Açık pembe */
            } else if (!ustundeMi && copKovasiUstunde) {
                copKovasiUstunde = false;
                aktifOge.classList.remove('cop-kovasi-ustunde');
                copKovasi.style.backgroundColor = '#ff69b4'; /* Pembe */
            }
        }
    }

    document.addEventListener('mousemove', (e) => {
        hareketIsleyici(e.clientX, e.clientY);
    });

    document.addEventListener('touchmove', (e) => {
        if (!e.touches || e.touches.length === 0) return;
        const t = e.touches[0];
        // Kaydırmayı engelle
        e.preventDefault();
        hareketIsleyici(t.clientX, t.clientY);
    }, { passive: false });

    // --- 4. Bırakma (mouseup / touchend) ---

    function birakmaIsleyici() {
        if (aktifOge) {
            // Çöp kovasının üzerinde bırakıldı mı kontrol et
            if (copKovasiUstunde) {
                // Bebeği silme - sadece aksesuar/kıyafetleri sil
                if (aktifOge !== mevcutBebekKonteyner) {
                    aktifOge.remove(); // Öğeyi sil
                    aktifOge = null; // Öğe silindi, null yap
                    boyutlandirmaYapiliyor = false;
                    copKovasiUstunde = false;
                    copKovasi.style.backgroundColor = '#ff69b4'; /* Pembe */
                    return; // Erken çık
                }
            }
            
            // Çöp kovası görsel geri bildirimini temizle
            aktifOge.classList.remove('cop-kovasi-ustunde');
            aktifOge.style.cursor = 'grab';
            aktifOge.style.zIndex = 10; // Z-index'i düşür
            aktifOge = null;
            boyutlandirmaYapiliyor = false; // Boyutlandırmayı bitir
            copKovasiUstunde = false;
            copKovasi.style.backgroundColor = '#ff69b4'; /* Pembe */
        }
    }

    document.addEventListener('mouseup', birakmaIsleyici);
    document.addEventListener('touchend', (e) => {
        e.preventDefault();
        birakmaIsleyici();
    }, { passive: false });

    // --- 5. Playlist Fonksiyonları ---
    
    sarkiItems.forEach((item) => {
        item.addEventListener('click', () => {
            const sarkiSrc = item.getAttribute('data-sarki');
            
            // Eğer aynı şarkıya tıklandıysa, durdur/başlat
            if (aktifSarki === item) {
                if (muzikPlayer.paused) {
                    muzikPlayer.play();
                    item.classList.add('oynatiliyor');
                } else {
                    muzikPlayer.pause();
                    item.classList.remove('oynatiliyor');
                }
                return;
            }
            
            // Önceki şarkıyı durdur ve görselini kaldır
            if (aktifSarki) {
                aktifSarki.classList.remove('oynatiliyor');
            }
            
            // Yeni şarkıyı çal
            muzikPlayer.src = sarkiSrc;
            muzikPlayer.play();
            item.classList.add('oynatiliyor');
            aktifSarki = item;
            
            // Şarkı bittiğinde görseli kaldır
            muzikPlayer.addEventListener('ended', () => {
                if (aktifSarki) {
                    aktifSarki.classList.remove('oynatiliyor');
                    aktifSarki = null;
                }
            }, { once: true });
        });
    });
});
