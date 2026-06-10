import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { apiCall } from '../ApiProvider';

const TokenModal = ({ Parent, onClose, }: { onClose: () => void, Parent: { isOpen: boolean, ParentType?: 'Asset' | 'Token' } }) => {

    const [formData, setFormData] = useState({
        name: '',
        qty: '',
        value: ''
    });

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
        const { name, value } = e.target;
        let cleanVal: string | number = value
        if (e.target.id == 'qty' || e.target.id == 'value') cleanVal = parseFloat(value)
        setFormData(prevState => ({
            ...prevState,
            [e.target.id]: cleanVal
        }));
    };


    const callSaveApi = async () => {
        const res = await apiCall({ _type: 'POST', path: '/asset', data: formData })
        console.log(res);
    }

    useEffect(() => {
        if (Parent.ParentType == 'Token') {
            (async () => {
                const res = await apiCall({ _type: 'GET', path: '/assets' })

            })()
        }
    })

    return (
        <>
            {Parent.isOpen && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Add {Parent.ParentType}</h2>

                        {
                            Parent.ParentType == 'Token' &&

                            <div className="relative inline-block text-left">
                                <div>
                                    <button type="button" className="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50" id="menu-button" aria-expanded="true" aria-haspopup="true">
                                        Options
                                        <svg className="-mr-1 h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" role="menu" aria-orientation="vertical" aria-labelledby="menu-button" tabIndex={-1}>
                                    <div className="py-1" role="none">
                                        <a href="#" className="text-gray-700 block px-4 py-2 text-sm" role="menuitem" tabIndex={-1} id="menu-item-0">Account settings</a>
                                        <a href="#" className="text-gray-700 block px-4 py-2 text-sm" role="menuitem" tabIndex={-1} id="menu-item-1">Support</a>
                                        <a href="#" className="text-gray-700 block px-4 py-2 text-sm" role="menuitem" tabIndex={-1} id="menu-item-2">License</a>
                                        <form method="POST" action="#" role="none">
                                            <button type="submit" className="text-gray-700 block w-full px-4 py-2 text-left text-sm" role="menuitem" tabIndex={-1} id="menu-item-3">Sign out</button>
                                        </form>
                                    </div>
                                </div>
                            </div>

                        }
                        <div className="flex justify-end mb-4">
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

export default TokenModal;
