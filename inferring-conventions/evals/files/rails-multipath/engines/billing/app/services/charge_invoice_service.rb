class ChargeInvoiceService
  def self.call(**params)
    new(**params).call
  end

  def initialize(**params)
    @params = params
  end

  def call
    Invoice.find(@params[:id]).update!(@params)
  end
end
