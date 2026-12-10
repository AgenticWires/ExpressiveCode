class IssueRefundService
  def self.call(**params)
    new(**params).call
  end

  def initialize(**params)
    @params = params
  end

  def call
    Refund.create!(@params)
  end
end
