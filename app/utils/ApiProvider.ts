import axios from "axios"
const axiosInst = axios.create({
    withCredentials: true
})
type HTTPMethods = 'POST' | 'GET'
const apiCall = async ({ _type, path, data, query }: { _type: HTTPMethods, path: string, data?: object, query?: object }) => {
    let res
    if (_type == 'POST') {
        res = await axiosInst.post('http://localhost:92/api' + path, data, { params: query })
    } else {
        res = await axiosInst.get('http://localhost:92/api' + path, { params: query })
    }
    return res.data
}
export { apiCall }
