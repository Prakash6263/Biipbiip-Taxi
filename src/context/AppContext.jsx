import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { seedState } from '../data/mockData';
import { loadState, saveState, uid } from '../utils/storage';
import { registerCompanyApi, loginCompanyApi, fetchCompanyCarsApi, loginSuperAdminApi, fetchAllDriversApi, updateDriverStatusApi, fetchAllCompaniesApi, updateCompanyStatusApi, fetchAllCompanyCarsApi, updateCompanyCarStatusApi, fetchDashboardStatsApi, fetchDriverRidesStatsApi, fetchDriverRatingsApi, deleteDriverRatingApi, fetchAllUsersApi, fetchSuperAdminRentalBookingsApi, fetchSuperAdminTaxiBookingsApi, fetchAllCouponsApi, createCouponApi, toggleCouponStatusApi, deleteCouponApi, fetchCouponStatsApi, fetchMyCompanyApi, fetchCompanyRentalBookingsApi, updateCompanyRentalBookingStatusApi, fetchRideTypesApi, createRideTypeApi, updateRideTypeApi, deleteRideTypeApi, fetchFaqsApi, createFaqApi, updateFaqApi, deleteFaqApi, fetchAllSupportApi, updateSupportStatusApi, fetchSuperAdminParcelBookingsApi, fetchSuperAdminParcelStatsApi, fetchSuperAdminParcelByIdApi, cancelSuperAdminParcelApi } from '../utils/api';

const AppContext = createContext(null);

let onUnauthorizedHandler = null;
if (typeof window !== 'undefined' && !window.__biipFetchWrapped) {
  window.__biipFetchWrapped = true;
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const response = await originalFetch(...args);
    try {
      const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
      const isApiCall = url.includes('node.aitechnotech.in/biip/api/v1');
      const isAuthEndpoint = url.includes('/login') || url.includes('/register');
      if (isApiCall && !isAuthEndpoint) {
        if (response.status === 401) {
          if (onUnauthorizedHandler) onUnauthorizedHandler();
        } else {
          const cloned = response.clone();
          const json = await cloned.json().catch(() => null);
          const msg = typeof json?.message === 'string' ? json.message.toLowerCase() : '';
          if (
            json?.statusCode === 401 ||
            msg.includes('invalid token') ||
            msg.includes('unauthorized') ||
            msg.includes('jwt expired')
          ) {
            if (onUnauthorizedHandler) onUnauthorizedHandler();
          }
        }
      }
    } catch {
      // Ignore interceptor parsing errors
    }
    return response;
  };
}

const defaultCancelReasons = [];

const defaultSupportTickets = [];

const initialState = () => {
  const loaded = loadState();
  if (!loaded) {
    return {
      ...seedState,
      driverNotifications: [],
      userNotifications: [],
      companyNotifications: [],
      coupons: seedState.coupons || [],
      allCompanyCars: [],
      driverRatings: [],
      cancelReasons: defaultCancelReasons,
      supportTickets: defaultSupportTickets,
      users: [],
      rentalBookings: [],
      taxiBookings: [],
    };
  }
  return {
    ...seedState,
    ...loaded,
    verificationRequests: loaded.verificationRequests || seedState.verificationRequests || [],
    driverNotifications: loaded.driverNotifications || [],
    userNotifications: loaded.userNotifications || [],
    companyNotifications: loaded.companyNotifications || [],
    coupons: loaded.coupons || seedState.coupons || [],
    allCompanyCars: loaded.allCompanyCars || [],
    driverRatings: loaded.driverRatings || [],
    cancelReasons: loaded.cancelReasons || defaultCancelReasons,
    supportTickets: loaded.supportTickets || defaultSupportTickets,
    users: loaded.users || [],
    rentalBookings: loaded.rentalBookings || [],
    taxiBookings: loaded.taxiBookings || [],
  };
};

export const mapBackendCar = (backendCar) => {
  if (!backendCar) return null;
  const doc = backendCar._doc || backendCar;

  const rawPhotos = backendCar.vehiclePhotos || doc.vehiclePhotos || [];
  const formattedPhotos = rawPhotos.map((photo) => {
    if (typeof photo !== 'string') return '';
    return photo.startsWith('http') || photo.startsWith('data:') ? photo : `https://node.aitechnotech.in/biip/api/v1/uploads/company-car/${photo}`;
  });

  const formatDocUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return `https://node.aitechnotech.in/biip/api/v1/uploads/company-car/${url}`;
  };

  const companyId = doc.companyId?._id || doc.companyId || backendCar.companyId || '';

  const backendStatus = String(doc.verificationStatus || backendCar.verificationStatus || '').toUpperCase();
  let adminVerified = false;
  if (backendStatus === 'APPROVED' || backendStatus === 'VERIFIED') {
    adminVerified = true;
  }

  return {
    id: doc._id || backendCar._id || uid('car'),
    companyId,
    name: doc.carName || backendCar.carName || '',
    brand: doc.vehicleBrand || backendCar.vehicleBrand || '',
    model: doc.vehicleModel || backendCar.vehicleModel || '',
    year: doc.manufacturingYear || backendCar.manufacturingYear || new Date().getFullYear(),
    registrationNo: doc.registrationNo || backendCar.registrationNo || '',
    fuelType: doc.fuelType || backendCar.fuelType || 'Petrol',
    transmission: doc.transmission || backendCar.transmission || 'Manual',
    seats: doc.noOfSeats || backendCar.noOfSeats || 5,
    doors: doc.noOfDoors || backendCar.noOfDoors || 4,
    pricePerDay: doc.perDayCharge || backendCar.perDayCharge || 0,
    mileage: doc.mileage || backendCar.mileage || '',
    color: doc.color || backendCar.color || '',
    vinNumber: doc.vinNumber || backendCar.vinNumber || '',
    ac: doc.airConditioning !== undefined ? doc.airConditioning : (backendCar.airConditioning !== undefined ? backendCar.airConditioning : true),
    description: doc.description || backendCar.description || '',
    status: doc.status || backendCar.status || 'available',
    adminVerified,
    image: formattedPhotos[0] || '',
    photos: formattedPhotos,
    insuranceInvoice: formatDocUrl(backendCar.insuranceInvoice || doc.insuranceInvoice),
    registrationCardImage: formatDocUrl(backendCar.registrationCardImage || doc.registrationCardImage),
    createdAt: doc.createdAt || backendCar.createdAt || new Date().toISOString(),
  };
};

export const AppProvider = ({ children }) => {
  const [state, setState] = useState(initialState);
  const [currentUser, setCurrentUser] = useState(() => {
    const raw = localStorage.getItem('car_rental_current_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('car_rental_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('car_rental_current_user');
    }
  }, [currentUser]);

  const login = async ({ email, password }) => {
    // 1. Try Super Admin Login first
    const superAdminResult = await loginSuperAdminApi(email, password);
    if (superAdminResult.success) {
      const userData = superAdminResult.userData;
      const superAdminUser = {
        id: userData._id,
        name: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        role: 'super_admin',
        token: userData.token
      };

      setState((prev) => {
        const nextUsers = prev.users.filter((u) => u.email.toLowerCase() !== email.toLowerCase());
        return {
          ...prev,
          users: [...nextUsers, superAdminUser],
        };
      });

      setCurrentUser(superAdminUser);
      syncAllDrivers(userData.token);
      syncAllCompanies(userData.token);
      return { ok: true, role: 'super_admin' };
    }

    // 2. Try Admin (Company) Login
    const companyResult = await loginCompanyApi(email, password);
    if (companyResult.success) {
      const companyData = companyResult.companyData;
      const adminId = companyData._id;
      const companyId = companyData._id;

      const newAdmin = {
        id: adminId,
        name: companyData.adminName,
        email: companyData.email,
        password,
        role: 'admin',
        companyId,
        token: companyData.token
      };

      const formattedDocs = (companyData.documents || []).map((doc) => {
        if (typeof doc === 'string') {
          return {
            name: doc.split('/').pop() || doc,
            url: doc.startsWith('http') ? doc : `https://node.aitechnotech.in/biip/uploads/${doc}`,
            uploadedAt: new Date().toISOString(),
          };
        }
        return doc;
      });

      const newCompany = {
        id: companyId,
        adminId,
        companyName: companyData.companyName,
        ownerName: companyData.ownerName,
        email: companyData.email,
        phone: companyData.phoneNumber,
        address: companyData.address,
        city: companyData.city || '',
        gstNumber: companyData.gstNumber,
        status: companyData.isVerified ? 'verified' : 'pending',
        rejectionReason: '',
        documents: formattedDocs,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const nextUsers = prev.users.filter((u) => u.email.toLowerCase() !== email.toLowerCase());
        const nextCompanies = prev.companies.filter((c) => c.id !== companyId);
        return {
          ...prev,
          users: [...nextUsers, newAdmin],
          companies: [...nextCompanies, newCompany],
        };
      });

      setCurrentUser(newAdmin);
      syncCompanyCars(companyData.token);
      syncMyCompany(companyData.token);
      syncCompanyRentalBookings(companyData.token);
      return { ok: true, role: 'admin' };
    }

    // If backend logins fail, return the error message
    const combinedMessage = companyResult.message || superAdminResult.message || 'Invalid credentials or incorrect role.';
    return { ok: false, message: combinedMessage };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('car_rental_current_user');
    localStorage.removeItem('car_rental_active_page');
  };

  onUnauthorizedHandler = logout;

  const registerCompany = async ({ adminName, email, password, company, rawDocuments }) => {
    const existing = state.users.some((user) => user.email.toLowerCase() === email.toLowerCase());
    if (existing) return { ok: false, message: 'This email is already registered.' };

    const apiResult = await registerCompanyApi({
      adminName,
      email,
      password,
      companyName: company.companyName,
      ownerName: company.ownerName,
      phoneNumber: company.phone,
      address: company.address,
      city: company.city,
      gstNumber: company.gstNumber,
      documents: rawDocuments,
    });

    if (!apiResult.success) {
      return { ok: false, message: apiResult.message };
    }

    const backendCompany = apiResult.company;

    const adminId = uid('admin');
    const companyId = backendCompany._id || uid('company');
    const newAdmin = {
      id: adminId,
      name: backendCompany.adminName || adminName,
      email: backendCompany.email || email,
      password,
      role: 'admin',
      companyId,
    };

    const formattedDocs = (backendCompany.documents || []).map((doc) => {
      if (typeof doc === 'string') {
        return {
          name: doc,
          url: doc.startsWith('http') ? doc : `https://node.aitechnotech.in/biip/uploads/${doc}`,
          uploadedAt: backendCompany.createdAt || new Date().toISOString(),
        };
      }
      return doc;
    });

    const newCompany = {
      id: companyId,
      adminId,
      companyName: backendCompany.companyName,
      ownerName: backendCompany.ownerName,
      email: backendCompany.email,
      phone: backendCompany.phoneNumber,
      address: backendCompany.address,
      city: backendCompany.city,
      gstNumber: backendCompany.gstNumber,
      status: backendCompany.isVerified ? 'verified' : 'pending',
      rejectionReason: '',
      documents: formattedDocs,
      createdAt: backendCompany.createdAt || new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newAdmin],
      companies: [...prev.companies, newCompany],
    }));

    setCurrentUser(newAdmin);
    return { ok: true };
  };

  const verifyCompany = async (companyId) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateCompanyStatusApi(companyId, 'APPROVED', currentUser.token);
      if (apiResult.success) {
        await syncAllCompanies(currentUser.token);
        return;
      }
      console.error('Failed to verify company on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((company) =>
        company.id === companyId ? { ...company, status: 'verified', rejectionReason: '' } : company,
      ),
    }));
  };

  const rejectCompany = async (companyId, reason) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateCompanyStatusApi(companyId, 'REJECTED', currentUser.token);
      if (apiResult.success) {
        await syncAllCompanies(currentUser.token);
        return;
      }
      console.error('Failed to reject company on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((company) =>
        company.id === companyId ? { ...company, status: 'rejected', rejectionReason: reason || 'Documents not approved.' } : company,
      ),
    }));
  };

  const syncCompanyCars = async (token) => {
    const apiResult = await fetchCompanyCarsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync cars from backend:', apiResult.message);
      return;
    }

    const backendCars = apiResult.cars || [];
    const formattedCars = backendCars.map(mapBackendCar).filter(Boolean);

    setState((prev) => {
      const companyId = currentUser?.companyId;
      const otherCars = prev.cars.filter((car) => car.companyId !== companyId);
      return {
        ...prev,
        cars: [...formattedCars, ...otherCars],
      };
    });
  };

  const syncAllDrivers = async (token) => {
    const apiResult = await fetchAllDriversApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync drivers from backend:', apiResult.message);
      return;
    }

    const backendDrivers = apiResult.drivers || [];
    const formattedRequests = backendDrivers.map((driver) => {
      const userName = driver.user ? `${driver.user.firstName || ''} ${driver.user.lastName || ''}`.trim() : 'Unnamed Driver';
      const userEmail = driver.user?.email || '';
      const userPhone = driver.user ? `${driver.user.countryCode || ''} ${driver.user.phoneNumber || ''}`.trim() : '';

      const mapDocument = (url, defaultName, key = '') => {
        if (!url) return null;
        let formattedUrl = url;
        if (typeof url === 'string' && !url.startsWith('http')) {
          formattedUrl = `https://node.aitechnotech.in/biip/api/v1/uploads/driver/${url}`;
        }

        let docStatus = 'pending';
        let docReason = '';
        const currentReq = state?.verificationRequests?.find(r => r.id === driver._id);
        if (currentReq) {
          let localDoc = null;
          if (key === 'nationalId_front') localDoc = currentReq.nationalId?.front;
          else if (key === 'nationalId_back') localDoc = currentReq.nationalId?.back;
          else if (key === 'driverLicense_front') localDoc = currentReq.driverLicense?.front;
          else if (key === 'driverLicense_back') localDoc = currentReq.driverLicense?.back;
          else if (key === 'vehicleRegistration') localDoc = currentReq.vehicleRegistration;
          else if (key === 'vehicleRegistrationBack') localDoc = currentReq.vehicleRegistrationBack;

          if (localDoc && localDoc.status) {
            docStatus = localDoc.status;
            docReason = localDoc.rejectionReason || '';
          }
        } else {
          if (driver.verificationStatus) {
            const s = String(driver.verificationStatus).toUpperCase();
            if (s === 'APPROVED' || s === 'VERIFIED') {
              docStatus = 'approved';
            } else if (s === 'REJECTED') {
              docStatus = 'rejected';
            }
          }
        }

        return {
          name: typeof url === 'string' ? url.split('/').pop() : defaultName,
          url: formattedUrl,
          uploadedAt: driver.createdAt || new Date().toISOString(),
          status: docStatus,
          rejectionReason: docReason,
        };
      };

      const nationalId = {
        front: mapDocument(driver.nationalIdFront, 'national_id_front.jpg', 'nationalId_front'),
        back: mapDocument(driver.nationalIdBack, 'national_id_back.jpg', 'nationalId_back'),
      };

      const driverLicense = {
        front: mapDocument(driver.driverLicenseFront, 'driver_license_front.jpg', 'driverLicense_front'),
        back: mapDocument(driver.driverLicenseBack, 'driver_license_back.jpg', 'driverLicense_back'),
      };

      const vehicleRegistration = mapDocument(driver.vehicleRegistrationFront, 'vehicle_registration_front.jpg', 'vehicleRegistration');
      const vehicleRegistrationBack = mapDocument(driver.vehicleRegistrationBack, 'vehicle_registration_back.jpg', 'vehicleRegistrationBack');

      let status = 'pending';
      const backendStatus = String(driver.verificationStatus || '').toUpperCase();
      if (backendStatus === 'APPROVED' || backendStatus === 'VERIFIED') {
        status = 'verified';
      } else if (backendStatus === 'REJECTED') {
        status = 'rejected';
      }

      const carImages = (driver.vehiclePhotos || []).map((photo) => {
        let formattedPhotoUrl = photo;
        if (typeof photo === 'string' && !photo.startsWith('http')) {
          formattedPhotoUrl = `https://node.aitechnotech.in/biip/api/v1/uploads/driver/${photo}`;
        }
        return { url: formattedPhotoUrl };
      });

      return {
        id: driver._id,
        companyId: driver.companyId || '',
        userName,
        userEmail,
        userPhone,
        avatar: driver.user?.avatar || '',
        gender: driver.user?.gender || '',
        isOnline: !!driver.isOnline,
        isActive: driver.user?.isActive !== undefined ? !!driver.user.isActive : true,
        nationalIdNumber: driver.nationalIdNumber || '',
        driverLicenseNumber: driver.driverLicenseNumber || '',
        fuelType: driver.fuelType || '',
        year: driver.year || '',
        nationalId,
        driverLicense,
        vehicleRegistration,
        vehicleRegistrationBack,
        carName: `${driver.brand || ''} ${driver.vehicleName || ''}`.trim() || 'Unknown Vehicle',
        registrationNo: driver.vehicleRegistrationNumber || '',
        carImages,
        status,
        rejectionReason: driver.rejectionReason || '',
        createdAt: driver.createdAt || new Date().toISOString(),
      };
    });

    setState((prev) => ({
      ...prev,
      verificationRequests: formattedRequests,
    }));
  };

  const syncAllCompanies = async (token) => {
    const apiResult = await fetchAllCompaniesApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync companies from backend:', apiResult.message);
      return;
    }

    const backendCompanies = apiResult.companies || [];
    const formattedCompanies = backendCompanies.map((company) => {
      const formattedDocs = (company.documents || []).map((doc, idx) => {
        if (typeof doc === 'string') {
          return {
            name: doc.split('/').pop() || `document_${idx + 1}.png`,
            url: doc.startsWith('http') ? doc : `https://node.aitechnotech.in/biip/api/v1/uploads/company/${doc}`,
            uploadedAt: company.createdAt || new Date().toISOString(),
          };
        }
        return doc;
      });

      let status = 'pending';
      if (company.isVerified) {
        status = 'verified';
      } else if (company.rejectionReason) {
        status = 'rejected';
      }

      return {
        id: company._id,
        adminId: company._id,
        companyName: company.companyName || 'Unnamed Company',
        ownerName: company.ownerName || 'Unnamed Owner',
        email: company.email || '',
        phone: company.phoneNumber || '',
        address: company.address || '',
        city: company.city || '',
        gstNumber: company.gstNumber || '',
        status,
        rejectionReason: company.rejectionReason || '',
        documents: formattedDocs,
        createdAt: company.createdAt || new Date().toISOString(),
      };
    });

    setState((prev) => ({
      ...prev,
      companies: formattedCompanies,
    }));
  };

  const syncAllCompanyCars = async (token) => {
    const apiResult = await fetchAllCompanyCarsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync company cars from backend:', apiResult.message);
      setState((prev) => ({
        ...prev,
        allCompanyCars: [],
      }));
      return;
    }

    const backendCars = apiResult.cars || [];

    const formattedCars = backendCars.map((car) => {
      const company = state.companies.find(c => c.id === (car.companyId?._id || car.companyId));
      const companyName = car.companyId?.companyName || company?.companyName || 'Unknown Company';

      const rawPhotos = car.vehiclePhotos || [];
      const formattedPhotos = rawPhotos.map((photo) => {
        if (typeof photo !== 'string') return '';
        return photo.startsWith('http') || photo.startsWith('data:') ? photo : `https://node.aitechnotech.in/biip/api/v1/uploads/company-car/${photo}`;
      });

      const formatDocUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `https://node.aitechnotech.in/biip/api/v1/uploads/company-car/${url}`;
      };

      let status = 'pending';
      if (car.isVerified === true) {
        status = 'verified';
      }

      return {
        id: car._id,
        companyId: car.companyId?._id || car.companyId || '',
        companyName,
        name: car.carName || '',
        brand: car.vehicleBrand || '',
        model: car.vehicleModel || '',
        year: car.manufacturingYear || new Date().getFullYear(),
        registrationNo: car.registrationNo || '',
        fuelType: car.fuelType || 'Petrol',
        transmission: car.transmission || 'Manual',
        seats: car.noOfSeats || 5,
        doors: car.noOfDoors || 4,
        pricePerDay: car.perDayCharge || 0,
        mileage: car.mileage || '',
        color: car.color || '',
        vinNumber: car.vinNumber || '',
        ac: car.airConditioning !== undefined ? car.airConditioning : true,
        description: car.description || '',
        status,
        rejectionReason: car.rejectionReason || '',
        image: formattedPhotos[0] || '',
        photos: formattedPhotos,
        insuranceInvoice: formatDocUrl(car.insuranceInvoice),
        registrationCardImage: formatDocUrl(car.registrationCardImage),
        createdAt: car.createdAt || new Date().toISOString(),
      };
    });

    setState((prev) => ({
      ...prev,
      allCompanyCars: formattedCars,
    }));
  };

  const syncDashboardStats = async (token) => {
    const apiResult = await fetchDashboardStatsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync dashboard stats from backend:', apiResult.message);
      return;
    }
    setState((prev) => ({
      ...prev,
      dashboardStats: apiResult.stats,
    }));
  };

  const syncDriverRidesStats = async (token) => {
    const apiResult = await fetchDriverRidesStatsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync driver rides stats from backend:', apiResult.message);
      return;
    }
    setState((prev) => ({
      ...prev,
      driverRidesStats: apiResult.driverRides || [],
    }));
  };

  const syncDriverRatings = async (token) => {
    const apiResult = await fetchDriverRatingsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync driver ratings from backend:', apiResult.message);
      return;
    }
    const formattedRatings = (apiResult.ratings || []).map((r) => ({
      id: r.id,
      riderName: r.riderName || 'Rider',
      driverName: r.driverName || 'Driver',
      rating: Number(r.rating) || 5,
      comment: r.comments || '',
      createdAt: r.dateAndTime || new Date().toISOString(),
    }));
    setState((prev) => ({
      ...prev,
      driverRatings: formattedRatings,
    }));
  };

  const addCar = (backendCar) => {
    const newCar = mapBackendCar(backendCar);
    if (newCar) {
      setState((prev) => ({ ...prev, cars: [newCar, ...prev.cars] }));
    }
  };

  const updateCar = (backendCar) => {
    const updated = mapBackendCar(backendCar);
    if (updated) {
      setState((prev) => ({
        ...prev,
        cars: prev.cars.map((car) => (car.id === updated.id ? updated : car)),
      }));
    }
  };

  const updateCarStatus = (carId, status) => {
    setState((prev) => ({
      ...prev,
      cars: prev.cars.map((car) => (car.id === carId ? { ...car, status } : car)),
    }));
  };

  const deleteCar = (carId) => {
    setState((prev) => ({
      ...prev,
      cars: prev.cars.filter((car) => car.id !== carId),
      rentalRequests: prev.rentalRequests.filter((request) => request.carId !== carId),
    }));
  };

  const createRentalRequest = (request) => {
    const car = state.cars.find((item) => item.id === request.carId);
    const newRequest = {
      id: uid('req'),
      companyId: car?.companyId,
      ...request,
      status: 'pending',
      adminNotes: '',
      userDocuments: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, rentalRequests: [newRequest, ...prev.rentalRequests] }));
    return { ok: true };
  };

  const uploadUserDocuments = ({ requestId, documents, adminNotes }) => {
    setState((prev) => ({
      ...prev,
      rentalRequests: prev.rentalRequests.map((request) =>
        request.id === requestId
          ? {
              ...request,
              userDocuments: [...(request.userDocuments || []), ...documents],
              adminNotes: adminNotes || request.adminNotes,
            }
          : request,
      ),
    }));
  };

  const approveRentalRequest = async (requestId) => {
    if (currentUser && currentUser.role === 'admin' && currentUser.token) {
      const apiResult = await updateCompanyRentalBookingStatusApi(currentUser.token, {
        bookingId: requestId,
        status: 'ACCEPTED',
      });
      if (!apiResult.success) {
        console.error('Failed to approve rental booking on backend:', apiResult.message);
        alert(apiResult.message || 'Failed to approve rental booking');
        return;
      }
      await syncCompanyRentalBookings(currentUser.token);
      return;
    }

    setState((prev) => {
      const request = prev.rentalRequests.find((item) => item.id === requestId);
      return {
        ...prev,
        rentalRequests: prev.rentalRequests.map((item) =>
          item.id === requestId ? { ...item, status: 'active' } : item,
        ),
        cars: prev.cars.map((car) => (car.id === request?.carId ? { ...car, status: 'booked' } : car)),
      };
    });
  };

  const rejectRentalRequest = async (requestId, notes) => {
    if (currentUser && currentUser.role === 'admin' && currentUser.token) {
      const apiResult = await updateCompanyRentalBookingStatusApi(currentUser.token, {
        bookingId: requestId,
        status: 'REJECTED',
        rejectionReason: notes || 'Rejected by company',
      });
      if (!apiResult.success) {
        console.error('Failed to reject rental booking on backend:', apiResult.message);
        alert(apiResult.message || 'Failed to reject rental booking');
        return;
      }
      await syncCompanyRentalBookings(currentUser.token);
      return;
    }

    setState((prev) => ({
      ...prev,
      rentalRequests: prev.rentalRequests.map((item) =>
        item.id === requestId ? { ...item, status: 'rejected', adminNotes: notes || item.adminNotes } : item,
      ),
    }));
  };

  const markReturned = (requestId) => {
    setState((prev) => {
      const request = prev.rentalRequests.find((item) => item.id === requestId);
      return {
        ...prev,
        rentalRequests: prev.rentalRequests.map((item) =>
          item.id === requestId ? { ...item, status: 'returned' } : item,
        ),
        cars: prev.cars.map((car) => (car.id === request?.carId ? { ...car, status: 'available' } : car)),
      };
    });
  };

  const approveVerificationRequest = async (requestId) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateDriverStatusApi(requestId, 'APPROVED', currentUser.token);
      if (!apiResult.success) {
        console.error('Failed to approve driver on backend:', apiResult.message);
        return;
      }
      await syncAllDrivers(currentUser.token);
      return;
    }

    setState((prev) => ({
      ...prev,
      verificationRequests: (prev.verificationRequests || []).map((req) =>
        req.id === requestId ? { ...req, status: 'verified', rejectionReason: '' } : req
      ),
    }));
  };

  const rejectVerificationRequest = async (requestId, reason) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateDriverStatusApi(requestId, 'REJECTED', currentUser.token);
      if (!apiResult.success) {
        console.error('Failed to reject driver on backend:', apiResult.message);
        return;
      }
      await syncAllDrivers(currentUser.token);
      return;
    }

    setState((prev) => ({
      ...prev,
      verificationRequests: (prev.verificationRequests || []).map((req) =>
        req.id === requestId ? { ...req, status: 'rejected', rejectionReason: reason || 'Documents not clear.' } : req
      ),
    }));
  };

  const updateDocumentVerificationStatus = (requestId, docKey, status, reason = '') => {
    setState((prev) => {
      const updatedRequests = (prev.verificationRequests || []).map((req) => {
        if (req.id !== requestId) return req;

        const updatedReq = { ...req };
        
        if (docKey === 'nationalId_front' && updatedReq.nationalId?.front) {
          updatedReq.nationalId = {
            ...updatedReq.nationalId,
            front: { ...updatedReq.nationalId.front, status, rejectionReason: reason }
          };
        } else if (docKey === 'nationalId_back' && updatedReq.nationalId?.back) {
          updatedReq.nationalId = {
            ...updatedReq.nationalId,
            back: { ...updatedReq.nationalId.back, status, rejectionReason: reason }
          };
        } else if (docKey === 'driverLicense_front' && updatedReq.driverLicense?.front) {
          updatedReq.driverLicense = {
            ...updatedReq.driverLicense,
            front: { ...updatedReq.driverLicense.front, status, rejectionReason: reason }
          };
        } else if (docKey === 'driverLicense_back' && updatedReq.driverLicense?.back) {
          updatedReq.driverLicense = {
            ...updatedReq.driverLicense,
            back: { ...updatedReq.driverLicense.back, status, rejectionReason: reason }
          };
        } else if (docKey === 'vehicleRegistration' && updatedReq.vehicleRegistration) {
          updatedReq.vehicleRegistration = {
            ...updatedReq.vehicleRegistration,
            status,
            rejectionReason: reason
          };
        } else if (docKey === 'vehicleRegistrationBack' && updatedReq.vehicleRegistrationBack) {
          updatedReq.vehicleRegistrationBack = {
            ...updatedReq.vehicleRegistrationBack,
            status,
            rejectionReason: reason
          };
        }

        // Re-calculate overall status
        const docs = [];
        if (updatedReq.nationalId?.front) docs.push(updatedReq.nationalId.front);
        if (updatedReq.nationalId?.back) docs.push(updatedReq.nationalId.back);
        if (updatedReq.driverLicense?.front) docs.push(updatedReq.driverLicense.front);
        if (updatedReq.driverLicense?.back) docs.push(updatedReq.driverLicense.back);
        if (updatedReq.vehicleRegistration) docs.push(updatedReq.vehicleRegistration);
        if (updatedReq.vehicleRegistrationBack) docs.push(updatedReq.vehicleRegistrationBack);

        const allApproved = docs.every(d => d && d.status === 'approved');
        const anyRejected = docs.some(d => d && d.status === 'rejected');

        if (allApproved) {
          updatedReq.status = 'verified';
          updatedReq.rejectionReason = '';
        } else if (anyRejected) {
          updatedReq.status = 'rejected';
          const rejectedReasons = docs
            .filter(d => d && d.status === 'rejected' && d.rejectionReason)
            .map(d => d.rejectionReason);
          updatedReq.rejectionReason = rejectedReasons.join('; ') || 'Some documents were rejected.';
        } else {
          updatedReq.status = 'pending';
        }

        return updatedReq;
      });

      return {
        ...prev,
        verificationRequests: updatedRequests,
      };
    });
  };

  const uploadDriverDocument = (requestId, docKey, fileObj) => {
    setState((prev) => {
      const updatedRequests = (prev.verificationRequests || []).map((req) => {
        if (req.id !== requestId) return req;

        const updatedReq = { ...req };
        const newDoc = {
          name: fileObj.name,
          type: fileObj.type,
          size: fileObj.size,
          url: fileObj.url,
          uploadedAt: new Date().toISOString(),
          status: 'pending',
          rejectionReason: ''
        };

        if (docKey === 'nationalId_front') {
          updatedReq.nationalId = {
            ...updatedReq.nationalId,
            front: newDoc
          };
        } else if (docKey === 'nationalId_back') {
          updatedReq.nationalId = {
            ...updatedReq.nationalId,
            back: newDoc
          };
        } else if (docKey === 'driverLicense_front') {
          updatedReq.driverLicense = {
            ...updatedReq.driverLicense,
            front: newDoc
          };
        } else if (docKey === 'driverLicense_back') {
          updatedReq.driverLicense = {
            ...updatedReq.driverLicense,
            back: newDoc
          };
        } else if (docKey === 'vehicleRegistration') {
          updatedReq.vehicleRegistration = newDoc;
        } else if (docKey === 'vehicleRegistrationBack') {
          updatedReq.vehicleRegistrationBack = newDoc;
        }

        // Re-calculate overall status
        const docs = [];
        if (updatedReq.nationalId?.front) docs.push(updatedReq.nationalId.front);
        if (updatedReq.nationalId?.back) docs.push(updatedReq.nationalId.back);
        if (updatedReq.driverLicense?.front) docs.push(updatedReq.driverLicense.front);
        if (updatedReq.driverLicense?.back) docs.push(updatedReq.driverLicense.back);
        if (updatedReq.vehicleRegistration) docs.push(updatedReq.vehicleRegistration);
        if (updatedReq.vehicleRegistrationBack) docs.push(updatedReq.vehicleRegistrationBack);

        const allApproved = docs.every(d => d && d.status === 'approved');
        const anyRejected = docs.some(d => d && d.status === 'rejected');

        if (allApproved) {
          updatedReq.status = 'verified';
          updatedReq.rejectionReason = '';
        } else if (anyRejected) {
          updatedReq.status = 'rejected';
          const rejectedReasons = docs
            .filter(d => d && d.status === 'rejected' && d.rejectionReason)
            .map(d => d.rejectionReason);
          updatedReq.rejectionReason = rejectedReasons.join('; ') || 'Some documents were rejected.';
        } else {
          updatedReq.status = 'pending';
        }

        return updatedReq;
      });

      return {
        ...prev,
        verificationRequests: updatedRequests,
      };
    });
  };

  const sendDriverNotification = (notificationData) => {
    const newNotification = {
      id: uid('notif'),
      ...notificationData,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      driverNotifications: [newNotification, ...(prev.driverNotifications || [])],
    }));
    return { ok: true };
  };

  const deleteDriverNotification = (notificationId) => {
    setState((prev) => ({
      ...prev,
      driverNotifications: (prev.driverNotifications || []).filter((n) => n.id !== notificationId),
    }));
  };

  const updateDriverNotification = (notificationId, updatedData) => {
    setState((prev) => ({
      ...prev,
      driverNotifications: (prev.driverNotifications || []).map((n) =>
        n.id === notificationId ? { ...n, ...updatedData } : n
      ),
    }));
    return { ok: true };
  };


  const sendUserNotification = (notificationData) => {
    const newNotification = {
      id: uid('notif'),
      ...notificationData,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      userNotifications: [newNotification, ...(prev.userNotifications || [])],
    }));
    return { ok: true };
  };

  const deleteUserNotification = (notificationId) => {
    setState((prev) => ({
      ...prev,
      userNotifications: (prev.userNotifications || []).filter((n) => n.id !== notificationId),
    }));
  };

  const updateUserNotification = (notificationId, updatedData) => {
    setState((prev) => ({
      ...prev,
      userNotifications: (prev.userNotifications || []).map((n) =>
        n.id === notificationId ? { ...n, ...updatedData } : n
      ),
    }));
    return { ok: true };
  };


  const sendCompanyNotification = (notificationData) => {
    const newNotification = {
      id: uid('notif'),
      ...notificationData,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      companyNotifications: [newNotification, ...(prev.companyNotifications || [])],
    }));
    return { ok: true };
  };

  const deleteCompanyNotification = (notificationId) => {
    setState((prev) => ({
      ...prev,
      companyNotifications: (prev.companyNotifications || []).filter((n) => n.id !== notificationId),
    }));
  };

  const updateCompanyNotification = (notificationId, updatedData) => {
    setState((prev) => ({
      ...prev,
      companyNotifications: (prev.companyNotifications || []).map((n) =>
        n.id === notificationId ? { ...n, ...updatedData } : n
      ),
    }));
    return { ok: true };
  };


  const createCoupon = async (couponData) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      let backendBenefitType = couponData.benefitType;
      if (couponData.benefitType === 'wallet_cashback') {
        backendBenefitType = 'Wallet Cashback';
      } else if (couponData.benefitType === 'rental_discount') {
        backendBenefitType = 'Rental Discount';
      } else if (couponData.benefitType === 'taxi_booking') {
        backendBenefitType = 'Taxi Booking';
      } else if (couponData.benefitType === 'free_day') {
        backendBenefitType = 'Free Booking Day';
      }

      const formattedData = {
        couponCode: couponData.code,
        campaignTitle: couponData.title,
        description: couponData.description || '',
        benefitType: backendBenefitType,
        benefitValue: Number(couponData.benefitValue),
        expirationDate: new Date(couponData.expiryDate).toISOString(),
      };

      const apiResult = await createCouponApi(formattedData, currentUser.token);
      if (apiResult.success) {
        await syncAllCoupons(currentUser.token);
        return { ok: true };
      } else {
        console.error('Failed to create coupon on backend:', apiResult.message);
        return { ok: false, message: apiResult.message };
      }
    }

    const newCoupon = {
      id: uid('coupon'),
      ...couponData,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      coupons: [newCoupon, ...(prev.coupons || [])],
    }));
    return { ok: true };
  };

  const deleteCoupon = async (couponId) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await deleteCouponApi(couponId, currentUser.token);
      if (apiResult.success) {
        await syncAllCoupons(currentUser.token);
        return;
      }
      console.error('Failed to delete coupon on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      coupons: (prev.coupons || []).filter((c) => c.id !== couponId),
    }));
  };

  const toggleCouponStatus = async (couponId) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await toggleCouponStatusApi(couponId, currentUser.token);
      if (apiResult.success) {
        await syncAllCoupons(currentUser.token);
        return;
      }
      console.error('Failed to toggle coupon status on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      coupons: (prev.coupons || []).map((c) => {
        if (c.id === couponId) {
          const nextStatus = c.status === 'active' ? 'inactive' : 'active';
          return { ...c, status: nextStatus };
        }
        return c;
      }),
    }));
  };

  const verifyCompanyCar = async (carId) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateCompanyCarStatusApi(carId, currentUser.token);
      if (apiResult.success) {
        await syncAllCompanyCars(currentUser.token);
        return;
      }
      console.error('Failed to verify/toggle company car status on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      allCompanyCars: prev.allCompanyCars.map((car) =>
        car.id === carId ? { ...car, status: car.status === 'verified' ? 'pending' : 'verified', rejectionReason: '' } : car,
      ),
    }));
  };

  const rejectCompanyCar = async (carId, reason) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await updateCompanyCarStatusApi(carId, currentUser.token);
      if (apiResult.success) {
        await syncAllCompanyCars(currentUser.token);
        return;
      }
      console.error('Failed to reject/toggle company car status on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      allCompanyCars: prev.allCompanyCars.map((car) =>
        car.id === carId ? { ...car, status: 'pending', rejectionReason: reason || 'Documents not approved.' } : car,
      ),
    }));
  };

  const syncAllUsers = async (token) => {
    const apiResult = await fetchAllUsersApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync users from backend:', apiResult.message);
      return;
    }

    const backendUsers = apiResult.users || [];
    const formattedUsers = backendUsers.map((u) => ({
      id: u._id,
      name: (u.firstName || u.lastName) ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : (u.phoneNumber || 'Unnamed Passenger'),
      email: u.email || 'N/A',
      phoneNumber: u.phoneNumber ? `${u.countryCode || ''} ${u.phoneNumber}`.trim() : 'N/A',
      avatar: u.avatar || 'https://st2.depositphotos.com/1006318/5909/v/450/depositphotos_59094701-stock-illustration-businessman-profile-icon.jpg',
      roles: u.roles || ['USER'],
      isVerified: !!u.isVerified,
      isActive: !!u.isActive,
      createdAt: u.createdAt || new Date().toISOString(),
    }));

    setState((prev) => ({
      ...prev,
      users: formattedUsers,
    }));
  };

  const syncAllRentalBookings = async (token) => {
    const apiResult = await fetchSuperAdminRentalBookingsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync rental bookings from backend:', apiResult.message);
      return;
    }

    const backendBookings = apiResult.rentalBookings || [];
    const formattedBookings = backendBookings.map((b) => ({
      id: b.id || b._id,
      customerName: b.customerName || 'N/A',
      carName: b.carName || 'N/A',
      phone: b.phone || 'N/A',
      email: b.email || 'N/A',
      days: b.days || 1,
      startDate: b.rentalDates?.start || new Date().toISOString(),
      endDate: b.rentalDates?.end || new Date().toISOString(),
      amount: b.amount || 0,
      status: b.status || 'PENDING',
      createdAt: b.createdAt || new Date().toISOString(),
    }));

    setState((prev) => ({
      ...prev,
      rentalBookings: formattedBookings,
    }));
  };

  const syncAllTaxiBookings = async (token) => {
    const apiResult = await fetchSuperAdminTaxiBookingsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync taxi bookings from backend:', apiResult.message);
      return;
    }

    const backendBookings = apiResult.taxiBookings || [];
    const formattedBookings = backendBookings.map((b) => ({
      id: b.bookingId || b._id,
      customerName: b.customerName || 'N/A',
      phone: b.phone || 'N/A',
      driverName: b.driverName || 'N/A',
      carName: b.carName || 'N/A',
      carNo: b.carNo || 'N/A',
      pickup: b.pickup || 'N/A',
      dropPoint: b.dropPoint || 'N/A',
      fare: b.fare || 0,
      status: b.status || 'PENDING',
      createdAt: b.createdAt || new Date().toISOString(),
    }));

    setState((prev) => ({
      ...prev,
      taxiBookings: formattedBookings,
    }));
  };

  const syncAllCoupons = async (token) => {
    const apiResult = await fetchAllCouponsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync coupons from backend:', apiResult.message);
      return;
    }

    const backendCoupons = apiResult.coupons || [];
    const formattedCoupons = backendCoupons.map((coupon) => {
      let frontendBenefitType = coupon.benefitType;
      if (coupon.benefitType === 'CASHBACK' || coupon.benefitType === 'Wallet Cashback') {
        frontendBenefitType = 'wallet_cashback';
      } else if (coupon.benefitType === 'PERCENTAGE_DISCOUNT' || coupon.benefitType === 'Rental Discount') {
        frontendBenefitType = 'rental_discount';
      } else if (coupon.benefitType === 'Taxi Booking') {
        frontendBenefitType = 'taxi_booking';
      } else if (coupon.benefitType === 'FREE_DAYS' || coupon.benefitType === 'Free Booking Day') {
        frontendBenefitType = 'free_day';
      }

      return {
        id: coupon._id,
        code: coupon.couponCode || '',
        title: coupon.campaignTitle || '',
        description: coupon.description || '',
        benefitType: frontendBenefitType,
        benefitValue: coupon.benefitValue || 0,
        expiryDate: coupon.expirationDate ? coupon.expirationDate.split('T')[0] : '',
        status: (coupon.status || 'ACTIVE').toLowerCase(),
        createdAt: coupon.createdAt || new Date().toISOString(),
      };
    });

    setState((prev) => ({
      ...prev,
      coupons: formattedCoupons,
    }));
  };

  const syncMyCompany = async (token) => {
    const apiResult = await fetchMyCompanyApi(token);
    if (!apiResult.success || !apiResult.companyData) {
      console.error('Failed to sync my company profile:', apiResult.message);
      return;
    }

    const companyData = apiResult.companyData;
    const companyId = companyData._id;
    const formattedDocs = (companyData.documents || []).map((doc) => {
      if (typeof doc === 'string') {
        return {
          name: doc.split('/').pop() || doc,
          url: doc.startsWith('http') ? doc : `https://node.aitechnotech.in/biip/api/v1/uploads/${doc}`,
          uploadedAt: companyData.createdAt || new Date().toISOString(),
        };
      }
      return doc;
    });

    const formattedCompany = {
      id: companyId,
      adminId: companyId,
      companyName: companyData.companyName,
      ownerName: companyData.ownerName,
      email: companyData.email,
      phone: companyData.phoneNumber,
      address: companyData.address,
      city: companyData.city || '',
      gstNumber: companyData.gstNumber,
      status: companyData.isVerified ? 'verified' : 'pending',
      isActive: companyData.isActive,
      rejectionReason: '',
      documents: formattedDocs,
      createdAt: companyData.createdAt || new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      companies: [
        ...prev.companies.filter((c) => c.id !== companyId),
        formattedCompany,
      ],
    }));
  };

  const syncCompanyRentalBookings = async (token) => {
    const apiResult = await fetchCompanyRentalBookingsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync company rental bookings:', apiResult.message);
      return;
    }

    const bookings = apiResult.bookings || [];
    const formattedRequests = bookings.map((b) => {
      const rawStatus = (b.status || 'PENDING').toUpperCase();
      let status = 'pending';
      if (rawStatus === 'ACCEPTED' || rawStatus === 'ACTIVE' || rawStatus === 'CONFIRMED') status = 'active';
      else if (rawStatus === 'REJECTED' || rawStatus === 'CANCELLED') status = 'rejected';
      else if (rawStatus === 'COMPLETED' || rawStatus === 'RETURNED') status = 'returned';

      const userObj = typeof b.userId === 'object' && b.userId !== null ? b.userId : (b.user || {});
      const carObj = typeof b.carId === 'object' && b.carId !== null ? b.carId : (b.car || {});

      return {
        id: b._id,
        companyId: typeof b.companyId === 'object' ? b.companyId?._id : (b.companyId || currentUser?.companyId),
        carId: carObj._id || b.carId,
        carName: carObj.carName || `${carObj.vehicleBrand || ''} ${carObj.vehicleModel || ''}`.trim(),
        customerName: userObj.fullName || `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || b.customerName || 'Customer',
        customerEmail: userObj.email || b.customerEmail || '',
        customerPhone: userObj.phoneNumber || b.customerPhone || '',
        pickupDate: b.pickupDate ? String(b.pickupDate).split('T')[0] : '',
        returnDate: b.returnDate ? String(b.returnDate).split('T')[0] : '',
        pickupLocation: b.pickupLocation || b.address || 'Company Office',
        totalAmount: b.totalAmount || b.totalPrice || 0,
        status,
        adminNotes: b.rejectionReason || b.adminNotes || '',
        userDocuments: (b.documents || b.userDocuments || []).map((doc) =>
          typeof doc === 'string' ? { name: doc.split('/').pop() || doc, url: doc } : doc
        ),
        createdAt: b.createdAt || new Date().toISOString(),
      };
    });

    setState((prev) => {
      const companyId = currentUser?.companyId;
      const otherRequests = prev.rentalRequests.filter(
        (r) => companyId && r.companyId !== companyId && !r.id.startsWith('6')
      );
      return {
        ...prev,
        rentalRequests: [...otherRequests, ...formattedRequests],
      };
    });
  };

  const syncRideTypes = async (token) => {
    const apiResult = await fetchRideTypesApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync ride types:', apiResult.message);
      return { ok: false, message: apiResult.message };
    }
    setState((prev) => ({
      ...prev,
      rideTypes: apiResult.rideTypes || [],
    }));
    return { ok: true, rideTypes: apiResult.rideTypes || [] };
  };

  const createRideType = async (data) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await createRideTypeApi(currentUser.token, data);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncRideTypes(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const updateRideType = async (id, data) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await updateRideTypeApi(currentUser.token, id, data);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncRideTypes(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const deleteRideType = async (id) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await deleteRideTypeApi(currentUser.token, id);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncRideTypes(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const syncFaqs = async (token) => {
    const apiResult = await fetchFaqsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync FAQs:', apiResult.message);
      return { ok: false, message: apiResult.message };
    }
    setState((prev) => ({
      ...prev,
      faqs: apiResult.faqs || [],
    }));
    return { ok: true, faqs: apiResult.faqs || [] };
  };

  const createFaq = async (data) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await createFaqApi(currentUser.token, data);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncFaqs(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const updateFaq = async (id, data) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await updateFaqApi(currentUser.token, id, data);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncFaqs(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const deleteFaq = async (id) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await deleteFaqApi(currentUser.token, id);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await syncFaqs(currentUser.token);
    return { ok: true, message: apiResult.message };
  };

  const syncAllSupport = async (token) => {
    const apiResult = await fetchAllSupportApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync support requests:', apiResult.message);
      return;
    }
    const formatted = (apiResult.supportRequests || []).map((item) => {
      const userObj = typeof item.userId === 'object' && item.userId !== null ? item.userId : (item.user || {});
      const rawStatus = (item.status || 'OPEN').toUpperCase();
      let status = 'Open';
      if (rawStatus === 'IN_PROGRESS') status = 'In Progress';
      else if (rawStatus === 'RESOLVED') status = 'Resolved';
      else if (rawStatus === 'CLOSED') status = 'Closed';

      return {
        id: item._id,
        companyId: item.companyId || userObj._id || '',
        companyName: userObj.fullName || `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || userObj.email || item.email || 'User',
        subject: item.subject || item.title || 'Support Request',
        category: item.category || item.type || 'General',
        description: item.message || item.description || '',
        status,
        rawStatus,
        createdAt: item.createdAt || new Date().toISOString(),
        messages: [
          {
            id: `msg-${item._id}`,
            sender: 'company',
            senderName: userObj.fullName || userObj.email || 'User',
            text: item.message || item.description || '',
            timestamp: item.createdAt || new Date().toISOString(),
          },
        ],
      };
    });

    setState((prev) => ({
      ...prev,
      supportTickets: formatted,
    }));
  };

  const syncParcelBookings = async (token, status = '') => {
    const apiResult = await fetchSuperAdminParcelBookingsApi(token, status);
    if (!apiResult.success) {
      console.error('Failed to sync parcel bookings:', apiResult.message);
      return { ok: false, message: apiResult.message };
    }
    setState((prev) => ({
      ...prev,
      parcelBookings: apiResult.parcelBookings || [],
    }));
    return { ok: true, parcelBookings: apiResult.parcelBookings || [] };
  };

  const syncParcelStats = async (token) => {
    const apiResult = await fetchSuperAdminParcelStatsApi(token);
    if (!apiResult.success) {
      console.error('Failed to sync parcel stats:', apiResult.message);
      return { ok: false, message: apiResult.message };
    }
    setState((prev) => ({
      ...prev,
      parcelStats: apiResult.stats || {},
    }));
    return { ok: true, stats: apiResult.stats || {} };
  };

  const getParcelDetail = async (id) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await fetchSuperAdminParcelByIdApi(currentUser.token, id);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    return { ok: true, parcel: apiResult.parcel };
  };

  const cancelParcelBooking = async (id) => {
    if (!currentUser?.token) return { ok: false, message: 'Not authenticated' };
    const apiResult = await cancelSuperAdminParcelApi(currentUser.token, id);
    if (!apiResult.success) return { ok: false, message: apiResult.message };
    await Promise.all([
      syncParcelBookings(currentUser.token),
      syncParcelStats(currentUser.token),
    ]);
    return { ok: true, message: apiResult.message };
  };

  const deleteDriverRating = async (id) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const apiResult = await deleteDriverRatingApi(id, currentUser.token);
      if (apiResult.success) {
        await syncDriverRatings(currentUser.token);
        return;
      }
      console.error('Failed to delete driver rating on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      driverRatings: prev.driverRatings.filter((r) => r.id !== id),
    }));
  };

  const addCancelReason = (reasonText, reasonTextPt) => {
    setState((prev) => ({
      ...prev,
      cancelReasons: [
        ...(prev.cancelReasons || []),
        { id: uid('reason'), reasonText, reasonTextPt, status: 'Active' }
      ]
    }));
  };

  const updateCancelReason = (id, reasonText, reasonTextPt) => {
    setState((prev) => ({
      ...prev,
      cancelReasons: (prev.cancelReasons || []).map((r) =>
        r.id === id ? { ...r, reasonText, reasonTextPt } : r
      )
    }));
  };

  const toggleCancelReasonStatus = (id) => {
    setState((prev) => ({
      ...prev,
      cancelReasons: (prev.cancelReasons || []).map((r) =>
        r.id === id ? { ...r, status: r.status === 'Active' ? 'Deactive' : 'Active' } : r
      )
    }));
  };

  const deleteCancelReason = (id) => {
    setState((prev) => ({
      ...prev,
      cancelReasons: (prev.cancelReasons || []).filter((r) => r.id !== id)
    }));
  };

  const createSupportTicket = (subject, category, description, companyId, companyName) => {
    const newTicket = {
      id: uid('ticket'),
      companyId: companyId || 'company_1',
      companyName: companyName || 'Apex Rentals',
      subject,
      category,
      description,
      status: 'Open',
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: uid('msg'),
          sender: 'company',
          senderName: companyName || 'Apex Rentals',
          text: description,
          timestamp: new Date().toISOString()
        }
      ]
    };

    setState((prev) => ({
      ...prev,
      supportTickets: [
        newTicket,
        ...(prev.supportTickets || [])
      ]
    }));
  };

  const addSupportTicketMessage = (ticketId, text, sender, senderName) => {
    setState((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        return {
          ...ticket,
          messages: [
            ...ticket.messages,
            {
              id: uid('msg'),
              sender, // 'company' or 'super_admin'
              senderName,
              text,
              timestamp: new Date().toISOString()
            }
          ]
        };
      })
    }));
  };

  const updateSupportTicketStatus = async (ticketId, status) => {
    if (currentUser && currentUser.role === 'super_admin' && currentUser.token) {
      const statusMap = {
        'Open': 'OPEN',
        'In Progress': 'IN_PROGRESS',
        'Resolved': 'RESOLVED',
        'Closed': 'CLOSED',
      };
      const backendStatus = statusMap[status] || status.toUpperCase().replace(/\s+/g, '_');
      const apiResult = await updateSupportStatusApi(currentUser.token, ticketId, backendStatus);
      if (apiResult.success) {
        await syncAllSupport(currentUser.token);
        return;
      }
      console.error('Failed to update support status on backend:', apiResult.message);
    }

    setState((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status } : ticket
      )
    }));
  };

  const deleteSupportTicket = (ticketId) => {
    setState((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets || []).filter((t) => t.id !== ticketId)
    }));
  };

  const resetDemoData = () => {
    setState({
      ...seedState,
      driverNotifications: [],
      userNotifications: [],
      companyNotifications: [],
      coupons: seedState.coupons || [],
      driverRatings: seedState.driverRatings || [],
      cancelReasons: defaultCancelReasons,
      supportTickets: defaultSupportTickets,
    });
    setCurrentUser(null);
    localStorage.removeItem('car_rental_current_user');
  };

  const value = useMemo(
    () => ({
      state,
      currentUser,
      login,
      logout,
      registerCompany,
      verifyCompany,
      rejectCompany,
      addCar,
      updateCar,
      syncCompanyCars,
      updateCarStatus,
      deleteCar,
      createRentalRequest,
      uploadUserDocuments,
      approveRentalRequest,
      rejectRentalRequest,
      markReturned,
      approveVerificationRequest,
      rejectVerificationRequest,
      updateDocumentVerificationStatus,
      uploadDriverDocument,
      sendDriverNotification,
      deleteDriverNotification,
      updateDriverNotification,
      sendUserNotification,
      deleteUserNotification,
      updateUserNotification,
      sendCompanyNotification,
      deleteCompanyNotification,
      updateCompanyNotification,
      createCoupon,
      deleteCoupon,
      toggleCouponStatus,
      resetDemoData,
      verifyCompanyCar,
      rejectCompanyCar,
      deleteDriverRating,
      addCancelReason,
      updateCancelReason,
      toggleCancelReasonStatus,
      deleteCancelReason,
      createSupportTicket,
      addSupportTicketMessage,
      updateSupportTicketStatus,
      deleteSupportTicket,
      syncAllDrivers,
      syncAllCompanies,
      syncAllCompanyCars,
      syncDriverRidesStats,
      syncDriverRatings,
      syncDashboardStats,
      syncAllUsers,
      syncAllRentalBookings,
      syncAllTaxiBookings,
      syncAllCoupons,
      syncMyCompany,
      syncCompanyRentalBookings,
      syncRideTypes,
      createRideType,
      updateRideType,
      deleteRideType,
      syncFaqs,
      createFaq,
      updateFaq,
      deleteFaq,
      syncAllSupport,
      syncParcelBookings,
      syncParcelStats,
      getParcelDetail,
      cancelParcelBooking,
    }),
    [state, currentUser],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};
