import { http, HttpResponse } from 'msw';

const API_BASE_URL = import.meta.env.VITE_SERVER_API_URL || 'http://localhost:3000';

// Mock Data Helpers
const generateLps = (count: number) => {
    return Array.from({ length: count }).map((_, i) => ({
        id: i + 1,
        title: `Mock LP Title ${i + 1}`,
        content: `This is a mock content for LP ${i + 1}. It contains some dummy text to simulate a real LP description.`,
        thumbnail: `https://picsum.photos/seed/${i + 1}/300/300`,
        published: true,
        authorId: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [{ id: 1, name: "Mock" }, { id: 2, name: "Test" }],
        likes: [] as any[]
    }));
};

const mockLps = generateLps(50);
const mockComments: any[] = []; // 댓글 저장소

// Stateful User Data
let currentUser = {
    id: 1,
    name: "Mock User",
    email: "mock@example.com",
    bio: "Hello, I am a mock user.",
    avatar: "https://i.pravatar.cc/150?u=1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
};

export const handlers = [
    // --- Auth Handlers ---

    // 1. 로그인 (POST /v1/auth/signin)
    http.post(`${API_BASE_URL}/v1/auth/signin`, async () => {
        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "로그인 성공",
            data: {
                id: currentUser.id,
                name: currentUser.name,
                accessToken: "mock-access-token-" + Date.now(),
                refreshToken: "mock-refresh-token-" + Date.now()
            }
        });
    }),

    // 2. 회원가입 (POST /v1/auth/signup)
    http.post(`${API_BASE_URL}/v1/auth/signup`, async ({ request }) => {
        const body = await request.json() as any;

        // Update current user with signup data
        currentUser = {
            ...currentUser,
            name: body.name || currentUser.name,
            email: body.email || currentUser.email,
            // Reset other fields if needed for a "fresh" account feel
            bio: "Hello! I'm new here.",
            avatar: "https://i.pravatar.cc/150?u=" + Date.now(),
            updatedAt: new Date().toISOString()
        };

        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "회원가입 성공",
            data: currentUser
        });
    }),

    // 3. 내 정보 조회 (GET /v1/users/me)
    http.get(`${API_BASE_URL}/v1/users/me`, () => {
        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "내 정보 조회 성공",
            data: currentUser
        });
    }),

    // 4. 로그아웃 (POST /v1/auth/signout)
    http.post(`${API_BASE_URL}/v1/auth/signout`, () => {
        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "로그아웃 성공",
            data: null
        });
    }),

    // 5. 토큰 갱신 (POST /v1/auth/refresh)
    http.post(`${API_BASE_URL}/v1/auth/refresh`, () => {
        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "토큰 갱신 성공",
            data: {
                id: currentUser.id,
                name: currentUser.name,
                accessToken: "new-mock-access-token-" + Date.now(),
                refreshToken: "new-mock-refresh-token-" + Date.now()
            }
        });
    }),

    // 6. 회원 탈퇴 (DELETE /v1/users)
    http.delete(`${API_BASE_URL}/v1/users`, () => {
        // Reset user to default on delete (optional simulation)
        currentUser = {
            id: 1,
            name: "Mock User",
            email: "mock@example.com",
            bio: "Hello, I am a mock user.",
            avatar: "https://i.pravatar.cc/150?u=1",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "회원 탈퇴 성공",
            data: null
        });
    }),

    // 7. 회원 정보 수정 (PATCH /v1/users)
    http.patch(`${API_BASE_URL}/v1/users`, async ({ request }) => {
        const body = await request.json() as any;

        currentUser = {
            ...currentUser,
            name: body.name || currentUser.name,
            bio: body.bio !== undefined ? body.bio : currentUser.bio,
            avatar: body.avatar || currentUser.avatar,
            updatedAt: new Date().toISOString()
        };

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "회원 정보 수정 성공",
            data: currentUser
        });
    }),

    // --- LP Handlers ---
    // 1. LP 목록 조회 (GET /v1/lps)
    http.get(`${API_BASE_URL}/v1/lps`, ({ request }) => {
        const url = new URL(request.url);
        const cursor = Number(url.searchParams.get('cursor')) || 0;
        const limit = Number(url.searchParams.get('limit')) || 20;
        const search = url.searchParams.get('search');
        const order = url.searchParams.get('order') || 'desc';

        let filteredLps = [...mockLps]; // 복사본 생성

        // 1. 검색 필터링
        if (search) {
            filteredLps = filteredLps.filter(lp =>
                lp.title.toLowerCase().includes(search.toLowerCase()) ||
                lp.content.toLowerCase().includes(search.toLowerCase())
            );
        }

        // 2. 정렬 (최신순/오래된순)
        filteredLps.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return order === 'asc' ? dateA - dateB : dateB - dateA;
        });

        // 3. 페이지네이션
        // Cursor-based pagination simulation
        // In this simple mock, we assume ID is the cursor
        // Note: For 'asc' order, cursor logic might need adjustment in a real DB, 
        // but for this simple array slice, we'll just slice by index for simplicity if cursor is not present,
        // or find index if cursor is present.

        // Simplified pagination for mock: just slice based on limit if no cursor, or find index.
        // To make it robust for sorting, we should find the index of the cursor item in the *sorted* list.
        let startIndex = 0;
        if (cursor) {
            const cursorIndex = filteredLps.findIndex(lp => lp.id === cursor);
            if (cursorIndex > -1) {
                startIndex = cursorIndex + 1;
            }
        }

        const slicedLps = filteredLps.slice(startIndex, startIndex + limit);

        const lastItem = slicedLps[slicedLps.length - 1];
        const nextCursor = lastItem ? lastItem.id : null;
        const hasNext = startIndex + limit < filteredLps.length;

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "요청이 성공했습니다.",
            data: {
                data: slicedLps,
                nextCursor,
                hasNext
            }
        });
    }),

    // 2. LP 상세 조회 (GET /v1/lps/:lpId)
    http.get(`${API_BASE_URL}/v1/lps/:lpId`, ({ params }) => {
        const { lpId } = params;
        const lp = mockLps.find(item => item.id === Number(lpId));

        if (!lp) {
            return HttpResponse.json({
                status: false,
                statusCode: 404,
                message: "LP를 찾을 수 없습니다.",
                data: null
            }, { status: 404 });
        }

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "요청이 성공했습니다.",
            data: lp
        });
    }),

    // 3. 댓글 목록 조회 (GET /v1/lps/:lpId/comments)
    http.get(`${API_BASE_URL}/v1/lps/:lpId/comments`, ({ params }) => {
        const { lpId } = params;
        const comments = mockComments.filter(c => c.lpId === Number(lpId));

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "요청이 성공했습니다.",
            data: {
                data: comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), // 최신순 정렬
                nextCursor: null,
                hasNext: false
            }
        });
    }),

    // 3-1. 댓글 작성 (POST /v1/lps/:lpId/comments)
    http.post(`${API_BASE_URL}/v1/lps/:lpId/comments`, async ({ params, request }) => {
        const { lpId } = params;
        const body = await request.json() as any;

        const newComment = {
            id: mockComments.length + 1,
            content: body.content,
            lpId: Number(lpId),
            authorId: currentUser.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            author: currentUser
        };

        mockComments.push(newComment);

        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "댓글이 작성되었습니다.",
            data: newComment
        });
    }),

    // 4. 좋아요 추가 (POST /v1/lps/:lpId/likes)
    http.post(`${API_BASE_URL}/v1/lps/:lpId/likes`, ({ params }) => {
        const { lpId } = params;
        const lp = mockLps.find(item => item.id === Number(lpId));

        if (lp) {
            // 이미 좋아요를 눌렀는지 확인 (간단하게 구현)
            if (!lp.likes.some((like: any) => like.userId === currentUser.id)) {
                lp.likes.push({ id: Date.now(), userId: currentUser.id, lpId: Number(lpId) });
            }
        }

        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "좋아요가 추가되었습니다.",
            data: { id: 1, userId: currentUser.id, lpId: Number(lpId) }
        });
    }),

    // 5. 좋아요 취소 (DELETE /v1/lps/:lpId/likes)
    http.delete(`${API_BASE_URL}/v1/lps/:lpId/likes`, ({ params }) => {
        const { lpId } = params;
        const lp = mockLps.find(item => item.id === Number(lpId));

        if (lp) {
            const likeIndex = lp.likes.findIndex((like: any) => like.userId === currentUser.id);
            if (likeIndex > -1) {
                lp.likes.splice(likeIndex, 1);
            }
        }

        return HttpResponse.json({
            status: true,
            statusCode: 200,
            message: "좋아요가 취소되었습니다.",
            data: { id: 1, userId: currentUser.id, lpId: Number(lpId) }
        });
    }),

    // 6. 이미지 업로드 (POST /v1/uploads)
    http.post(`${API_BASE_URL}/v1/uploads`, async ({ request }) => {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || !(file instanceof File)) {
            return HttpResponse.json({
                status: false,
                statusCode: 400,
                message: "파일이 없습니다.",
                data: null
            }, { status: 400 });
        }

        // Convert File to Base64 Data URI
        const buffer = await file.arrayBuffer();
        const base64 = btoa(
            new Uint8Array(buffer)
                .reduce((data, byte) => data + String.fromCharCode(byte), '')
        );
        const dataUri = `data:${file.type};base64,${base64}`;

        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "이미지가 업로드되었습니다.",
            data: { imageUrl: dataUri }
        });
    }),

    // 7. LP 생성 (POST /v1/lps)
    http.post(`${API_BASE_URL}/v1/lps`, async ({ request }) => {
        const body = await request.json() as any;
        const newLp = {
            id: mockLps.length + 1,
            ...body, // thumbnail 포함
            authorId: currentUser.id, // 현재 사용자로 생성
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            likes: [] as any[]
        };

        mockLps.unshift(newLp); // 최신순으로 보이게 앞에 추가

        return HttpResponse.json({
            status: true,
            statusCode: 201,
            message: "LP가 생성되었습니다.",
            data: newLp
        });
    }),

    // 8. LP 수정 (PATCH /v1/lps/:lpId)
    http.patch(`${API_BASE_URL}/v1/lps/:lpId`, async ({ params, request }) => {
        const { lpId } = params;
        const body = await request.json() as any;
        const lpIndex = mockLps.findIndex(item => item.id === Number(lpId));

        if (lpIndex > -1) {
            mockLps[lpIndex] = {
                ...mockLps[lpIndex],
                ...body,
                updatedAt: new Date().toISOString()
            };

            return HttpResponse.json({
                status: true,
                statusCode: 200,
                message: "LP가 수정되었습니다.",
                data: mockLps[lpIndex]
            });
        }

        return HttpResponse.json({
            status: false,
            statusCode: 404,
            message: "LP를 찾을 수 없습니다.",
            data: null
        }, { status: 404 });
    }),

    // 9. LP 삭제 (DELETE /v1/lps/:lpId)
    http.delete(`${API_BASE_URL}/v1/lps/:lpId`, ({ params }) => {
        const { lpId } = params;
        const lpIndex = mockLps.findIndex(item => item.id === Number(lpId));

        if (lpIndex > -1) {
            mockLps.splice(lpIndex, 1);
            return HttpResponse.json({
                status: true,
                statusCode: 200,
                message: "LP가 삭제되었습니다.",
                data: null
            });
        }

        return HttpResponse.json({
            status: false,
            statusCode: 404,
            message: "LP를 찾을 수 없습니다.",
            data: null
        }, { status: 404 });
    })
];