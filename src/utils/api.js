const API_BASE_URL = 'https://node.aitechnotech.in/biip/api/v1';

export const registerCompanyApi = async (data) => {
  try {
    const formData = new FormData();
    formData.append('adminName', data.adminName);
    formData.append('email', data.email);
    formData.append('password', data.password);
    formData.append('companyName', data.companyName);
    formData.append('ownerName', data.ownerName);
    formData.append('phoneNumber', data.phoneNumber);
    formData.append('address', data.address);
    formData.append('city', data.city);
    formData.append('gstNumber', data.gstNumber || '');

    if (data.documents) {
      // If documents is a FileList or array of File objects
      const filesArray = Array.from(data.documents);
      filesArray.forEach((file) => {
        formData.append('documents', file);
      });
    }

    const response = await fetch(`${API_BASE_URL}/company/register`, {
      method: 'POST',
      body: formData,
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Registration failed from server',
      };
    }

    return {
      success: true,
      company: resJson.data.company,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in registerCompanyApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during registration.',
    };
  }
};

export const loginCompanyApi = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/company/login`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Login failed from server',
      };
    }

    return {
      success: true,
      companyData: resJson.data.companyData,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in loginCompanyApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during login.',
    };
  }
};

export const addCarApi = async (data, token) => {
  try {
    const formData = new FormData();
    formData.append('carName', data.carName);
    formData.append('vehicleBrand', data.vehicleBrand);
    formData.append('vehicleModel', data.vehicleModel);
    formData.append('manufacturingYear', data.manufacturingYear);
    formData.append('color', data.color);
    formData.append('vinNumber', data.vinNumber || '');
    formData.append('registrationNo', data.registrationNo);
    formData.append('perDayCharge', data.perDayCharge);
    formData.append('fuelType', data.fuelType);
    formData.append('transmission', data.transmission);
    formData.append('noOfSeats', data.noOfSeats);
    formData.append('noOfDoors', data.noOfDoors);
    formData.append('mileage', data.mileage || '');
    formData.append('airConditioning', String(data.airConditioning));
    formData.append('bluetooth', 'true');
    formData.append('usb', 'true');
    formData.append('gps', 'true');
    formData.append('description', data.description || '');

    if (data.vehiclePhotos && data.vehiclePhotos.length > 0) {
      data.vehiclePhotos.forEach((file) => {
        formData.append('vehiclePhotos', file);
      });
    }

    if (data.insuranceInvoice) {
      formData.append('insuranceInvoice', data.insuranceInvoice);
    }
    if (data.registrationCardImage) {
      formData.append('registrationCardImage', data.registrationCardImage);
    }

    const response = await fetch(`${API_BASE_URL}/company/car`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Adding car failed from server',
      };
    }

    return {
      success: true,
      car: resJson.data.car,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in addCarApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during adding car.',
    };
  }
};

export const fetchCompanyCarsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/company/cars`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching cars failed from server',
      };
    }

    return {
      success: true,
      cars: resJson.data.cars,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchCompanyCarsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching cars.',
    };
  }
};

export const fetchCarByIdApi = async (carId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/company/car/${carId}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching car details failed from server',
      };
    }

    return {
      success: true,
      car: resJson.data.car,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchCarByIdApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching car details.',
    };
  }
};

export const updateCarApi = async (data, token) => {
  try {
    const formData = new FormData();
    formData.append('carId', data.carId);
    formData.append('carName', data.carName);
    formData.append('vehicleBrand', data.vehicleBrand);
    formData.append('vehicleModel', data.vehicleModel);
    formData.append('manufacturingYear', data.manufacturingYear);
    formData.append('color', data.color);
    formData.append('vinNumber', data.vinNumber || '');
    formData.append('registrationNo', data.registrationNo);
    formData.append('perDayCharge', data.perDayCharge);
    formData.append('fuelType', data.fuelType);
    formData.append('transmission', data.transmission);
    formData.append('noOfSeats', data.noOfSeats);
    formData.append('noOfDoors', data.noOfDoors);
    formData.append('mileage', data.mileage || '');
    formData.append('airConditioning', String(data.airConditioning));
    formData.append('bluetooth', 'true');
    formData.append('usb', 'true');
    formData.append('gps', 'true');
    formData.append('description', data.description || '');

    if (data.vehiclePhotos && data.vehiclePhotos.length > 0) {
      data.vehiclePhotos.forEach((file) => {
        if (file instanceof File) {
          formData.append('vehiclePhotos', file);
        }
      });
    } else {
      formData.append('vehiclePhotos', 'string');
    }

    if (data.insuranceInvoice) {
      formData.append('insuranceInvoice', data.insuranceInvoice);
    }
    if (data.registrationCardImage) {
      formData.append('registrationCardImage', data.registrationCardImage);
    }

    const response = await fetch(`${API_BASE_URL}/company/car`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Updating car failed from server',
      };
    }

    return {
      success: true,
      car: resJson.data.car,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in updateCarApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during updating car.',
    };
  }
};

export const loginSuperAdminApi = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/login`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Super Admin login failed from server',
      };
    }

    return {
      success: true,
      userData: resJson.data.userData,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in loginSuperAdminApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during login.',
    };
  }
};

export const fetchAllDriversApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/all/drivers`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching drivers failed from server',
      };
    }

    return {
      success: true,
      drivers: resJson.data.drivers,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchAllDriversApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching drivers.',
    };
  }
};

export const updateDriverStatusApi = async (driverId, status, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/driver/update/status`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ driverId, status }),
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Updating driver status failed from server',
      };
    }

    return {
      success: true,
      driver: resJson.data.driver,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in updateDriverStatusApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during updating driver status.',
    };
  }
};

export const fetchAllCompaniesApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/all/companies`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching companies failed from server',
      };
    }

    return {
      success: true,
      companies: resJson.data.companies,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchAllCompaniesApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching companies.',
    };
  }
};

export const updateCompanyStatusApi = async (companyId, status, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/company/update/status`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: companyId }),
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Updating company status failed from server',
      };
    }

    return {
      success: true,
      company: resJson.data.company,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in updateCompanyStatusApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during updating company status.',
    };
  }
};

export const fetchAllCompanyCarsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/all/cars`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching company cars failed from server',
      };
    }

    return {
      success: true,
      cars: resJson.data.companiesCar || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchAllCompanyCarsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching company cars.',
    };
  }
};

export const updateCompanyCarStatusApi = async (carId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/car/${carId}/status`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Updating company car status failed from server',
      };
    }

    return {
      success: true,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in updateCompanyCarStatusApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during updating company car status.',
    };
  }
};

export const fetchDashboardStatsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/dashboard-stats`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching dashboard stats failed from server',
      };
    }

    return {
      success: true,
      stats: resJson.data,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchDashboardStatsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching dashboard stats.',
    };
  }
};

export const fetchDriverRidesStatsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/driver-rides`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching driver rides stats failed from server',
      };
    }

    return {
      success: true,
      driverRides: resJson.data.driverRides || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchDriverRidesStatsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching driver rides stats.',
    };
  }
};

export const fetchDriverRatingsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/driver-ratings`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching driver ratings failed from server',
      };
    }

    return {
      success: true,
      ratings: resJson.data.ratings || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchDriverRatingsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching driver ratings.',
    };
  }
};

export const deleteDriverRatingApi = async (ratingId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/rating/${ratingId}`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Deleting driver rating failed from server',
      };
    }

    return {
      success: true,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in deleteDriverRatingApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during deleting driver rating.',
    };
  }
};

export const fetchDriverByIdApi = async (driverId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/driver/${driverId}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching driver details failed from server',
      };
    }

    return {
      success: true,
      driverData: resJson.data,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchDriverByIdApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching driver details.',
    };
  }
};

export const fetchAllUsersApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/users`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, users: [], message: resJson.message };
    }

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching users list failed from server',
      };
    }

    return {
      success: true,
      users: resJson.data?.users || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchAllUsersApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching users list.',
    };
  }
};

export const fetchSuperAdminRentalBookingsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/rental-bookings`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching rental bookings failed from server',
      };
    }

    return {
      success: true,
      rentalBookings: resJson.data?.rentalBookings || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchSuperAdminRentalBookingsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching rental bookings.',
    };
  }
};

export const fetchSuperAdminTaxiBookingsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/taxi-bookings`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching taxi bookings failed from server',
      };
    }

    return {
      success: true,
      taxiBookings: resJson.data?.taxiBookings || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchSuperAdminTaxiBookingsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching taxi bookings.',
    };
  }
};

export const fetchAllCouponsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/coupon/all`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching coupons failed from server',
      };
    }

    return {
      success: true,
      coupons: resJson.data?.coupons || [],
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchAllCouponsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching coupons.',
    };
  }
};

export const createCouponApi = async (couponData, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/coupon/create`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(couponData),
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Creating coupon failed from server',
      };
    }

    return {
      success: true,
      coupon: resJson.data,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in createCouponApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during creating coupon.',
    };
  }
};

export const toggleCouponStatusApi = async (couponId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/coupon/${couponId}/status`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Toggling coupon status failed from server',
      };
    }

    return {
      success: true,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in toggleCouponStatusApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during toggling coupon status.',
    };
  }
};

export const deleteCouponApi = async (couponId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/coupon/${couponId}`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Deleting coupon failed from server',
      };
    }

    return {
      success: true,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in deleteCouponApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during deleting coupon.',
    };
  }
};

export const fetchCouponStatsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/coupon/stats`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    const resJson = await response.json();

    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching coupon stats failed from server',
      };
    }

    return {
      success: true,
      stats: resJson.data?.stats,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchCouponStatsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching coupon stats.',
    };
  }
};

// ==========================================
// COMPANY PROFILE & RENTAL BOOKING APIs
// ==========================================

export const fetchMyCompanyApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/company/my`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching company profile failed from server',
      };
    }
    return {
      success: true,
      companyData: resJson.data?.companyData || resJson.data,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchMyCompanyApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching company profile.',
    };
  }
};

export const fetchCompanyRentalBookingsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/car-rental/company/bookings`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, bookings: [], message: resJson.message };
    }
    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching company rental bookings failed from server',
      };
    }
    const bookings = Array.isArray(resJson.data)
      ? resJson.data
      : (resJson.data?.bookings || resJson.data?.rentalBookings || []);
    return {
      success: true,
      bookings,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchCompanyRentalBookingsApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during fetching company rental bookings.',
    };
  }
};

export const updateCompanyRentalBookingStatusApi = async (token, { bookingId, status, rejectionReason }) => {
  try {
    const payload = { bookingId, status };
    if (rejectionReason) payload.rejectionReason = rejectionReason;
    const response = await fetch(`${API_BASE_URL}/car-rental/company/bookings/status`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Updating booking status failed from server',
      };
    }
    return {
      success: true,
      booking: resJson.data,
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in updateCompanyRentalBookingStatusApi:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred during updating booking status.',
    };
  }
};

// ==========================================
// SUPER ADMIN RIDE TYPE APIs
// ==========================================

export const fetchRideTypesApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ride-type`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });
    const resJson = await response.json();
    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, rideTypes: [], message: resJson.message };
    }
    if (!response.ok || !resJson.success) {
      return {
        success: false,
        message: resJson.message || 'Fetching ride types failed from server',
      };
    }
    const rideTypes = Array.isArray(resJson.data) ? resJson.data : (resJson.data?.rideTypes || []);
    return { success: true, rideTypes, message: resJson.message };
  } catch (error) {
    console.error('API Error in fetchRideTypesApi:', error);
    return { success: false, message: error.message || 'Network error fetching ride types.' };
  }
};

export const createRideTypeApi = async (token, data) => {
  try {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('baseFare', String(data.baseFare));
    formData.append('perKmCharge', String(data.perKmCharge));
    formData.append('perMinuteCharge', String(data.perMinuteCharge));
    formData.append('minimumFare', String(data.minimumFare));
    formData.append('seats', String(data.seats));
    if (data.image instanceof File) {
      formData.append('image', data.image);
    }

    const response = await fetch(`${API_BASE_URL}/ride-type/add`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Creating ride type failed' };
    }
    return { success: true, rideType: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in createRideTypeApi:', error);
    return { success: false, message: error.message || 'Network error creating ride type.' };
  }
};

export const updateRideTypeApi = async (token, id, data) => {
  try {
    const formData = new FormData();
    if (data.title !== undefined) formData.append('title', data.title);
    if (data.baseFare !== undefined) formData.append('baseFare', String(data.baseFare));
    if (data.perKmCharge !== undefined) formData.append('perKmCharge', String(data.perKmCharge));
    if (data.perMinuteCharge !== undefined) formData.append('perMinuteCharge', String(data.perMinuteCharge));
    if (data.minimumFare !== undefined) formData.append('minimumFare', String(data.minimumFare));
    if (data.seats !== undefined) formData.append('seats', String(data.seats));
    if (data.image instanceof File) {
      formData.append('image', data.image);
    }

    const response = await fetch(`${API_BASE_URL}/ride-type/${id}`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Updating ride type failed' };
    }
    return { success: true, rideType: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in updateRideTypeApi:', error);
    return { success: false, message: error.message || 'Network error updating ride type.' };
  }
};

export const deleteRideTypeApi = async (token, id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ride-type/${id}`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Deleting ride type failed' };
    }
    return { success: true, message: resJson.message };
  } catch (error) {
    console.error('API Error in deleteRideTypeApi:', error);
    return { success: false, message: error.message || 'Network error deleting ride type.' };
  }
};

// ==========================================
// SUPER ADMIN FAQ APIs
// ==========================================

export const fetchFaqsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/faq`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
    });
    const resJson = await response.json();
    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, faqs: [], message: resJson.message };
    }
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Fetching FAQs failed' };
    }
    const faqs = Array.isArray(resJson.data) ? resJson.data : (resJson.data?.faqs || []);
    return { success: true, faqs, message: resJson.message };
  } catch (error) {
    console.error('API Error in fetchFaqsApi:', error);
    return { success: false, message: error.message || 'Network error fetching FAQs.' };
  }
};

export const createFaqApi = async (token, { question, answer }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/faq/add`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ question, answer }),
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Creating FAQ failed' };
    }
    return { success: true, faq: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in createFaqApi:', error);
    return { success: false, message: error.message || 'Network error creating FAQ.' };
  }
};

export const updateFaqApi = async (token, id, { question, answer }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/faq/${id}`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ question, answer }),
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Updating FAQ failed' };
    }
    return { success: true, faq: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in updateFaqApi:', error);
    return { success: false, message: error.message || 'Network error updating FAQ.' };
  }
};

export const deleteFaqApi = async (token, id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/faq/${id}`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Deleting FAQ failed' };
    }
    return { success: true, message: resJson.message };
  } catch (error) {
    console.error('API Error in deleteFaqApi:', error);
    return { success: false, message: error.message || 'Network error deleting FAQ.' };
  }
};

// ==========================================
// SUPER ADMIN SUPPORT APIs
// ==========================================

export const fetchAllSupportApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/support/all`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, supportRequests: [], message: resJson.message };
    }
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Fetching support requests failed' };
    }
    const supportRequests = Array.isArray(resJson.data)
      ? resJson.data
      : (resJson.data?.supportRequests || resJson.data?.supports || []);
    return { success: true, supportRequests, message: resJson.message };
  } catch (error) {
    console.error('API Error in fetchAllSupportApi:', error);
    return { success: false, message: error.message || 'Network error fetching support requests.' };
  }
};

export const updateSupportStatusApi = async (token, id, status) => {
  try {
    const response = await fetch(`${API_BASE_URL}/support/${id}`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Updating support status failed' };
    }
    return { success: true, supportRequest: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in updateSupportStatusApi:', error);
    return { success: false, message: error.message || 'Network error updating support status.' };
  }
};

// ==========================================
// SUPER ADMIN PARCEL APIs
// ==========================================

export const fetchSuperAdminParcelBookingsApi = async (token, status = '') => {
  try {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const response = await fetch(`${API_BASE_URL}/super-admin/parcel-bookings${query}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (resJson.statusCode === 404 || (resJson.message && resJson.message.toLowerCase().includes('not found'))) {
      return { success: true, parcelBookings: [], message: resJson.message };
    }
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Fetching parcel bookings failed' };
    }
    return {
      success: true,
      parcelBookings: resJson.data?.parcelBookings || (Array.isArray(resJson.data) ? resJson.data : []),
      message: resJson.message,
    };
  } catch (error) {
    console.error('API Error in fetchSuperAdminParcelBookingsApi:', error);
    return { success: false, message: error.message || 'Network error fetching parcel bookings.' };
  }
};

export const fetchSuperAdminParcelStatsApi = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/parcel-stats`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Fetching parcel stats failed' };
    }
    return { success: true, stats: resJson.data || {}, message: resJson.message };
  } catch (error) {
    console.error('API Error in fetchSuperAdminParcelStatsApi:', error);
    return { success: false, message: error.message || 'Network error fetching parcel stats.' };
  }
};

export const fetchSuperAdminParcelByIdApi = async (token, id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/parcel/${id}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Fetching parcel detail failed' };
    }
    return { success: true, parcel: resJson.data?.parcel || resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in fetchSuperAdminParcelByIdApi:', error);
    return { success: false, message: error.message || 'Network error fetching parcel detail.' };
  }
};

export const cancelSuperAdminParcelApi = async (token, id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/super-admin/parcel/${id}/cancel`, {
      method: 'PATCH',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });
    const resJson = await response.json();
    if (!response.ok || !resJson.success) {
      return { success: false, message: resJson.message || 'Cancelling parcel failed' };
    }
    return { success: true, parcel: resJson.data, message: resJson.message };
  } catch (error) {
    console.error('API Error in cancelSuperAdminParcelApi:', error);
    return { success: false, message: error.message || 'Network error cancelling parcel.' };
  }
};







