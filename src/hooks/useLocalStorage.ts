export const useLocalStorage = (key: string) => {
    const setItem = (value: unknown) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.log(error);
        }
    };

    const getItem = () => {
        try {
            const item = localStorage.getItem(key);
            if (!item) return null;
            try {
                return JSON.parse(item);
            } catch {
                // JSON 파싱 실패 시 원본 문자열 반환 (예: "mock-access-token...")
                return item;
            }
        } catch (error) {
            console.log(error);
            return null;
        }
    };

    const removeItem = () => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.log(error);
        }
    };

    return { setItem, getItem, removeItem };
};