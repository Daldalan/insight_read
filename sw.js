// 서비스 워커 - 오프라인 지원 및 캐싱
const CACHE_NAME = 'flashcard-app-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/flashcard.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
    'https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css'
];

// 설치 이벤트 - 캐시에 리소스 저장
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('캐시 열기');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('리소스 캐시 완료');
                return self.skipWaiting();
            })
    );
});

// 활성화 이벤트 - 오래된 캐시 정리
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('오래된 캐시 삭제:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('서비스 워커 활성화');
            return self.clients.claim();
        })
    );
});

// fetch 이벤트 - 네트워크 요청 가로채기
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // API 요청은 네트워크 우선 전략 사용
    if (url.pathname.includes('/tables/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // 성공적인 응답을 캐시에 저장
                    if (response.ok) {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // 네트워크 실패 시 캐시에서 반환
                    return caches.match(request);
                })
        );
    } else {
        // 정적 리소스는 캐시 우선 전략 사용
        event.respondWith(
            caches.match(request)
                .then((response) => {
                    // 캐시에 있으면 반환
                    if (response) {
                        return response;
                    }
                    
                    // 없으면 네트워크에서 가져오기
                    return fetch(request).then((networkResponse) => {
                        // 새로운 응답을 캐시에 저장
                        if (networkResponse.ok) {
                            const responseClone = networkResponse.clone();
                            caches.open(CACHE_NAME).then((cache) => {
                                cache.put(request, responseClone);
                            });
                        }
                        return networkResponse;
                    });
                })
                .catch(() => {
                    // 오프라인일 때는 캐시만 사용
                    return caches.match(request);
                })
        );
    }
});