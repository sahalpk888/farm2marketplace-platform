import React from 'react';
import UserChatBOT from '../../component/UserChatBOT';
import { useAppContext } from '../../context/AppContext';
import { MessageCircle, Package, AlertCircle } from 'lucide-react';

const UserChat = () => {
  const { orderdetails } = useAppContext();

  return (
    <div className='w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100'>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">
              Order Chat
            </h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600 ml-10 sm:ml-11">
            Communicate directly with your delivery driver
          </p>
        </div>

        {/* Main Content */}
        {orderdetails?.orderId && orderdetails?.status === "ACTIVE" ? (
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:p-8">
            

            {/* Chat Component */}
            <UserChatBOT />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-8 sm:p-12 lg:p-16">
            <div className="max-w-md mx-auto text-center">
              {/* Icon */}
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full mb-6">
                <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" />
              </div>

              {/* Message */}
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3">
                No Active Order
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mb-8">
                You need to create a ride request before you can start chatting with a driver.
              </p>

              {/* Action Button */}
              <button
                onClick={() => window.location.href = '/user/order'}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
              >
                <Package className="w-5 h-5" />
                Create Order
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserChat;