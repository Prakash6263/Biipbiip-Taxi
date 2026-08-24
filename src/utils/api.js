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






