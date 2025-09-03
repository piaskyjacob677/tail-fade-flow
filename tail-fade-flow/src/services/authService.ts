import axios from "axios";
export const catchAxiosError = (error: any) => {
    if (!error.request) throw "Error is ocoured!";
    else if (!error.response) throw "Network error!";
    else if (typeof error.response.data === "string" && !error.response.data.includes("<html")) throw error.response.data;
    else throw "Error is ocoured!";
}
export const signin = async (email: string, password: string) => {
    try {
        const res = await axios.post("/auth/signin/local", {
            email,
            password
        });
        if (res.data.token) localStorage.setItem("token", res.data.token);
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}
export const signup = async (email: string, password: string, phone: string) => {
    try {
        const res = await axios.post("/auth/signup", {
            email,
            password,
            phone
        });
        if (res.data.token) localStorage.setItem("token", res.data.token);
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}
export const getOnBoarding = async () => {
    try {
        const res = await axios.get("/auth/onboarding");
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}
export const addOnBoarding = async (question: string, answer: string) => {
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