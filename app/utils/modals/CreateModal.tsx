import React, { useState } from 'react';
import $ from 'jquery'
import { apiCall } from '../ApiProvider';

const Modal = ({ Parent, onClose, assetList }: {
    assetList: {
        ID: number,
        Name: string,
        Value: number,
        Qty: number,
        Type: string,
        Location: string
    }[], onClose: () => void, Parent: { isOpen: boolean, ParentType?: 'Asset' | 'Token' | 'Transfer' }
}) => {

    const formDataObj: {
        name?: string,
        qty?: string,
        value?: string,
        type?: string
        location?: string
        token?: {
            id: number,
            asset: string
        },
        transfer_tok?: ''
    } = {}

    const [formData, setFormData] = useState(formDataObj);

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
        const { name, value } = e.target;
        let cleanVal: string | number = value
        if (e.target.id == 'qty' || e.target.id == 'value') cleanVal = value == '' ? '' : parseFloat(value)
        setFormData(prevState => ({
            ...prevState,
            [e.target.id]: cleanVal
        }));
    };


    const callSaveApi = async () => {
        if (Parent.ParentType == 'Token') {
            await apiCall({ _type: 'POST', path: '/token', data: { asset_id: formData.token?.id } })
            return onClose()
        }else if (Parent.ParentType == 'Transfer') {
            await apiCall({ _type: 'POST', path: '/transfer', data: { tok: formData.transfer_tok } })
            return onClose()
        }
        await apiCall({ _type: 'POST', path: '/asset', data: formData })
        return onClose()
    }

    // useEffect(() => {
    // }, [])

    return (
        <>
            {Parent.isOpen && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">{Parent.ParentType == 'Transfer' ? 'Use transfer token' : `Add ${Parent.ParentType}`}</h2>
                        {
                            Parent.ParentType == 'Transfer' &&
                            <form>
                                <div className="mb-4">
                                    <label htmlFor="tok" className="block text-sm font-medium text-gray-700">Token Hash</label>
                                    <input type="text" placeholder='XXXXX' id="transfer_tok" onChange={handleChange} value={formData.transfer_tok} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                            </form>
                        }
                        {
                            Parent.ParentType == 'Token' &&
                            <div className="relative inline-block text-left">
                                <div>
                                    <button onClick={() => { $('#token_menu').toggle() }} type="button" className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                                        id="menu-button" aria-expanded="true" aria-haspopup="true">
                                        {formData?.token?.asset || 'Select Asset'}
                                        <svg className="-mr-1 h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="absolute right-0 z-10 mt-2 w-56 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none"
                                    id='token_menu' role="menu" aria-orientation="vertical" aria-labelledby="menu-button" style={{ display: 'none' }} tabIndex={-1}>
                                    <div className="py-1" role="none">
                                        {assetList.map(ast =>
                                            <a key={ast.ID} onClick={() => { setFormData({ token: { id: ast.ID, asset: ast.Name } }); $('#token_menu').toggle() }} className="text-gray-700 block px-4 py-2 text-sm" role="menuitem" tabIndex={-1} id={"menu-item-" + ast.ID}>{ast.Name}</a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        }
                        {
                            Parent.ParentType == 'Asset' &&
                            <form>
                                <div className="mb-4">
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                                    <input type="text" id="name" onChange={handleChange} value={formData.name} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="value" className="block text-sm font-medium text-gray-700">Value</label>
                                    <input type="text" id="value" onChange={handleChange} value={formData.value} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="qty" className="block text-sm font-medium text-gray-700">Qty</label>
                                    <input type="number" id="qty" onChange={handleChange} value={formData.qty} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
                                    <input type="text" id="type" onChange={handleChange} value={formData.type} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                                <div className="mb-4">
                                    <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
                                    <input type="text" id="location" onChange={handleChange} value={formData.location} className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md" />
                                </div>
                            </form>
                        }
                        <div className="flex justify-end mt-4 mb-4">
                            <button onClick={callSaveApi} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Submit</button>
                        </div>

                        <div className="flex justify-end">
                            <button onClick={onClose} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Close</button>
                        </div>
                    </div>

                </div>

            )}
        </>
    );
};

export default Modal;
