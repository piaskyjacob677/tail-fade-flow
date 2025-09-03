import axios from "axios";
export const catchAxiosError = (error: any) => {
    if (!error.request) throw "Error is ocoured!";
    else if (!error.response) throw "Network error!";
    else if (typeof error.response.data === "string" && !error.response.data.includes("<html")) throw error.response.data;
    else throw "Error is ocoured!";
}
export const getContextId = async () => {
    try {
        const res = await axios.get("/sportsbook/context-id");
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}
export const getAccounts = async () => {
    try {
        const res = await axios.get("/sportsbook/accounts");
        return res.data;
    } catch (error) {
        catchAxiosError(error)
    }
}