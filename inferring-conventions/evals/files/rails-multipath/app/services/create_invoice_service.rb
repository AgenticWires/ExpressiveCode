class CreateInvoiceService
  def self.call(**params)
    new(**params).call
  end

  def initialize(**params)
    @params = params
  end

  def call
    Invoice.create!(@params)
  end
end
