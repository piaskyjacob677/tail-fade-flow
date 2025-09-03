import axios from "axios";
export const catchAxiosError = (error: any) => {
    if (!error.request) throw "Error is ocoured!";
    else if (!error.response) throw "Network error!";
    else if (typeof error.response.data === "string" && !error.response.data.includes("<html")) throw error.response.data;
    else throw "Error is ocoured!";
}
export const onboarding = async (question: string, answer: string) => {
    try {
        const res = await axios.put("/auth/onboarding", {
            question,
            answer
        });
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}
export const getOnboarding = async () => {
    try {
        const res = await axios.get("/auth/onboarding");
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}