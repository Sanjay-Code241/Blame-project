import React, { Suspense, lazy, useEffect, useState } from "react";
import { apiCall } from "../utils/ApiProvider";
import { LineElement } from "chart.js";
import ChartComponent from "../utils/charts/lineChart";
import cookies from "js-cookie";
const CrudModal = lazy(() => import("../utils/modals/CreateModal"));

const Home = () => {
  const [Assets, setAssets] = useState([
    {
      ID: 0,
      Name: "",
      Value: 0,
      Qty: 0,
      Type: "",
      Location: "",
    },
  ]);

  const [Transfers, setTransfers] = useState<Transfer[]>();

  const [Meta, setMeta] = useState({
    assets: 0,
    worth: 0,
  });

  interface Token {
    ID: number;
    Asset: {
      Name: string;
      Status: string;
    };
    Token_Key: string;
    Status: boolean;
  }

  interface Transfer {
    ID: number;
    Asset_ID: number;
    Payer: number;
    Beneficiary: number;
    TxnType?: string;
  }

  const [Tokens, setTokens] = useState<Token[]>();

  const [Refresh, setRefresh] = useState(false);

  const modalObj: {
    isOpen: boolean;
    ParentType?: "Asset" | "Token" | "Transfer";
  } = {
    isOpen: false,
  };

  const [Modal, ModalCb] = useState(modalObj);

  useEffect(() => {
    (() => {
      let sum = 0;
      Assets.forEach((val) => {
        sum += val.Qty * val.Value;
      });
      setMeta({
        worth: sum,
        assets: Assets.length,
      });
    })();
  }, [Assets]);

  useEffect(() => {
    (async () => {
      const t1 = (async () => {
        const val = await apiCall({ _type: "GET", path: "/assets" });
        setAssets(val.data);
        return val;
      })();
      const t2 = (async () => {
        const res = await apiCall({ _type: "GET", path: "/token" });
        setTokens(res.data);
      })();
      const t3 = (async () => {
        const res = await apiCall({ _type: "GET", path: "/transfer" });
        setTransfers(res.data);
      })();

      await Promise.allSettled([t1, t2, t3]);
    })();
  }, [Refresh]);

  const containerStyle = {
    display: "flex",
    justifyContent: "space-between", // Aligns items with space between them
    alignItems: "center", // Aligns items vertically in the center
    // direction: "",
    /* Other styles */
  };

  // const callSaveApi = async () => {
  //     if (Parent.ParentType == 'Token') {
  //         await apiCall({ _type: 'POST', path: '/token', data: { asset_id: formData.token?.id } })
  //         return onClose()
  //     }
  //     await apiCall({ _type: 'POST', path: '/asset', data: formData })
  //     return onClose()
  // }

  return (
    <div className="row p-5">
      <div className="col ">
        <div className="row">
          <div style={containerStyle}>
            <div className="card">
              <div className="card-body">
                <div>Hello! {"User"} 🫡</div>
              </div>
            </div>
            <div className="row">
              <button
                className="bg-blue-500 text-white px-4 rounded-full"
                onClick={() => {
                    cookies.remove("auth");
                    window.location.href = "/login";
                }}
              >
                Logout
              </button>
            </div>
            <div className="row">
              <div className="card">
                <div className="card-body">
                  <div>Assets: {Meta.assets}</div>
                  <div>Worth: {Meta.worth}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-row mb-2">
          <div className="font-sans font-thin text-4xl">My Assets🪙</div>
          <button
            className="bg-blue-500 text-white px-4 ml-2 rounded-full"
            onClick={() => ModalCb({ isOpen: true, ParentType: "Asset" })}
          >
            Add
          </button>
        </div>
        <div
          className="table-wrp block max-h-96 overflow-y-auto mx-auto"
          style={{ maxHeight: "30vh" }}
        >
          <table className="min-w-full bg-white border border-gray-300 rounded-md overflow-hidden">
            <thead
              className="bg-grey-100"
              style={{ position: "sticky", top: "0px", margin: "0 0 0 0" }}
            >
              <tr>
                <th className="py-2 px-4 border-b">ID</th>
                <th className="py-2 px-4 border-b">Name</th>
                <th className="py-2 px-4 border-b">Value💲</th>
                <th className="py-2 px-4 border-b">Qty</th>
                <th className="py-2 px-4 border-b">Type</th>
                <th className="py-2 px-4 border-b">Location</th>
                {/* <th className="py-2 px-4 border-b">Action</th> */}
              </tr>
            </thead>
            <tbody>
              {Assets.map((ass, index) => (
                <tr className="hover:bg-grey-50" key={index}>
                  <td className="py-2 px-4 border-b text-center">{ass.ID}</td>
                  <td className="py-2 px-4 border-b text-center">{ass.Name}</td>
                  <td className="py-2 px-4 border-b text-center">
                    {ass.Value}
                  </td>
                  <td className="py-2 px-4 border-b text-center">{ass.Qty}</td>
                  <td className="py-2 px-4 border-b text-center">{ass.Type}</td>
                  <td className="py-2 px-4 border-b text-center">
                    {ass.Location}
                  </td>
                  {/* <td className="py-2 px-4 border-b text-center">
                                        <button className="bg-blue-500 text-white px-4">View Asset Chain</button>
                                    </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-row mt-4 mb-2">
          <div className="font-sans font-thin text-4xl">Tokens🔗</div>
          <button
            className="bg-blue-500 text-white px-4 ml-2 rounded-full"
            onClick={() => ModalCb({ isOpen: true, ParentType: "Token" })}
          >
            Add
          </button>
        </div>
        <div
          className="table-wrp block overflow-auto mx-auto"
          style={{ maxHeight: "30vh" }}
        >
          <table className="min-w-full bg-white border border-gray-300 rounded-md overflow-hidden">
            <thead
              className="bg-grey-100"
              style={{ position: "sticky", top: "0px", margin: "0 0 0 0" }}
            >
              <tr>
                <th className="py-2 px-4 border-b">ID</th>
                <th className="py-2 px-4 border-b">Asset</th>
                <th className="py-2 px-4 border-b">Token</th>
                <th className="py-2 px-4 border-b">Status</th>
                <th className="py-2 px-4 border-b">Action</th>
              </tr>
            </thead>
            <tbody>
              {Tokens?.map((trf, index) => (
                <tr className="hover:bg-grey-50" key={index}>
                  <td className="py-2 px-4 border-b text-center">{trf.ID}</td>
                  <td className="py-2 px-4 border-b text-center">
                    {trf.Asset.Name}
                  </td>
                  <td className="group py-2 px-4 border-b text-center">
                    {/* {trf.Token_Key} */}
                    <button
                      data-tooltip-target={"tooltip-" + index}
                      className="text-blue-500 hover:text-red-500 duration-300"
                    >
                      View Token
                    </button>
                    <div
                      data-tooltip={"tooltip-" + index}
                      className="hidden group-hover:flex flex-col
                                         bg-gray-700 rounded-lg text-white overflow-auto text-wrap max-w-xs px-2 py-1"
                    >
                      <button
                        className="bg-blue-500 rounded max-w-max p-1"
                        onClick={() => {
                          const copyText = trf.Token_Key;
                          navigator.clipboard.writeText(copyText);
                          alert("Copied the text: " + copyText);
                        }}
                      >
                        Copy
                      </button>
                      <p className="whitespace-normal">{trf.Token_Key}</p>
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b text-center">
                    {trf.Status ? "Active" : "Inactive"}
                  </td>
                  <td>
                    <button
                      className="bg-blue-500 text-white rounded max-w-max p-1"
                      onClick={async () => {
                        await apiCall({
                          _type: "POST",
                          path: "/token",
                          data: {
                            tok_id: trf.ID,
                            is_delete: true,
                          },
                        });
                        window.location.href = "/";
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-row mt-4 mb-2">
          <div className="font-sans font-thin text-4xl">Transfers💱</div>
          <button
            className="bg-blue-500 text-white px-4 ml-2 rounded-full"
            onClick={() => ModalCb({ isOpen: true, ParentType: "Transfer" })}
          >
            Use
          </button>
        </div>
        <div
          className="table-wrp block overflow-auto mx-auto"
          style={{ maxHeight: "30vh" }}
        >
          <table className="min-w-full bg-white border border-gray-300 rounded-md overflow-hidden">
            <thead
              className="bg-grey-100"
              style={{ position: "sticky", top: "0px", margin: "0 0 0 0" }}
            >
              <tr>
                <th className="py-2 px-4 border-b">ID</th>
                <th className="py-2 px-4 border-b">Asset ID</th>
                <th className="py-2 px-4 border-b">Txn Type</th>
              </tr>
            </thead>
            <tbody>
              {Transfers?.map((trf, index) => (
                <tr className="hover:bg-grey-50" key={index}>
                  <td className="py-2 px-4 border-b text-center">{trf.ID}</td>
                  <td className="py-2 px-4 border-b text-center">
                    {trf.Asset_ID}
                  </td>
                  <td className="py-2 px-4 border-b text-center">
                    {trf.TxnType}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="row mt-4">
          <div className="flex-row mt-5">
            <div className="font-sans font-thin text-4xl">My Reports💹</div>
            <div className="flex-row mb-4 p-10">
              <div className="font-sans font-thin text-2xl mb-5">
                Asset Trends
              </div>
              <ChartComponent trend="asset" />
            </div>
            <div className="flex-row p-10">
              <div className="font-sans font-thin text-2xl mb-5">
                Transaction Trends
              </div>
              <ChartComponent trend="txn" />
            </div>
          </div>
        </div>
      </div>
      {Modal.isOpen
        ? (() => (
            <Suspense>
              <CrudModal
                Parent={Modal}
                assetList={Assets}
                onClose={() => {
                  setRefresh(!Refresh);
                  ModalCb({ isOpen: false });
                }}
              />
            </Suspense>
          ))()
        : ""}
    </div>
  );
};

export { Home };
