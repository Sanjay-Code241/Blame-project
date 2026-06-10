package utils

import (
	"encoding/json"
	"net/http"
)

type RespBody struct {
	Data   interface{} `json:"data"`
	Status bool        `json:"status"`
	Error  string      `json:"error"`
}

func Response(w http.ResponseWriter, resp *RespBody) {
	res, err := json.Marshal(resp)
	if err != nil {
		w.Write([]byte(err.Error()))
		return
	}
	w.Write(res)
}
