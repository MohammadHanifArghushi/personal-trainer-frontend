// this is the type of Customer based on API response
export interface Customer {
  firstname: string;
  lastname: string;
  streetaddress: string;
  postcode: string;
  city: string;
  email: string;
  phone: string;
  _links: {
    self: {
      href: string;
    };
    customer: {
      href: string;
    };
    trainings: {
      href: string;
    };
  };
}

// type of the training based on API response
export interface Training {
  date: string;
  duration: number;
  activity: string;
  _links: {
    self: {
      href: string;
    };
    training: {
      href: string;
    };
    customer: {
      href: string;
    };
  };
}

// Training with customer info that we can get from gettrainings endpoint
export interface TrainingWithCustomer {
  id: number;
  date: string;
  duration: number;
  activity: string;
  customer: {
    id: number;
    firstname: string;
    lastname: string;
    streetaddress: string;
    postcode: string;
    city: string;
    email: string;
    phone: string;
  };
}

// we have two types of API response which is the customer and trainings 
export interface CustomersResponse {
  _embedded: {
    customers: Customer[];
  };
}

export interface TrainingsResponse {
  _embedded: {
    trainings: Training[];
  };
}
