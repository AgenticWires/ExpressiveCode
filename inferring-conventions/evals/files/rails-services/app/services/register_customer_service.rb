class RegisterCustomerService
  def self.call(**params)
    new(**params).call
  end

  def initialize(**params)
    @params = params
  end

  def call
    Customer.create!(@params)
  end
end
