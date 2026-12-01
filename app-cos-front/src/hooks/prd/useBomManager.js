import { useState } from "react";
import { useUI } from "@/context/AppUIContext";
import { useNotifications } from "@/context/NotificationContext";
import { useEffect } from "react";
import { apiRequest } from "@/utils/api";
import validate, { generateDataModel } from "@/models/validator";
import T_FG_BOM_MASTER from "@/models/prd/bom/T_FG_BOM_MASTER.json";
import T_FG_BOM_DETAILS from "@/models/prd/bom/T_FG_BOM_DETAILS.json";
import T_FG_BOM_OVERHEAD from "@/models/prd/bom/T_FG_BOM_OVERHEAD.json";
import T_FG_BOM_OUTPUT from "@/models/prd/bom/T_FG_BOM_OUTPUT.json";
const dataModel = generateDataModel(T_FG_BOM_MASTER);
const dataModelItem = generateDataModel(T_FG_BOM_DETAILS);
const dataModelBom = generateDataModel(T_FG_BOM_DETAILS);
const dataModelFoh = generateDataModel(T_FG_BOM_OVERHEAD);
const dataModelOut = generateDataModel(T_FG_BOM_OUTPUT);
import { generateGuid } from "@/utils/guid.js";
import {
  formatDateForOracle,
  formatCalendarDate,
  formatDateForNetCoreAPI,
  formatDateTime,
} from "@/utils/datetime";

const useBomManager = () => {
  const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();
  const { addNotification } = useNotifications();
  const [pgView, setPgView] = useState("SYS_VW_LST_1");
  const [pgName, setPgName] = useState("BOM List");
  const [readOnly, setReadOnly] = useState(false);
  const [stopEdit, setStopEdit] = useState(false);
  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState(dataModel);
  const [listDataItem, setListDataItem] = useState([]);
  const [formDataItem, setFormDataItem] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [showModal, setShowModal] = useState({ show: false, modal: "" });
  const [modalTitle, setModalTitle] = useState({ title: "", subTitle: "" });

  //others
  const [listCompany, setListCompany] = useState([]);
  const [listFloors, setListFloors] = useState([]);
  const [listUnits, setListUnits] = useState([]);
  const [listBOMItems, setListBOMItems] = useState([]);

  const [listRMItems, setListRMItems] = useState([]);
  const [formDataItemRM, setFormDataItemRM] = useState({});

  const [listFOHItems, setListFOHItems] = useState([]);
  const [formDataItemFOH, setFormDataItemFOH] = useState({});

  const [listSFGItems, setListSFGItems] = useState([]);
  const [formDataItemSFG, setFormDataItemSFG] = useState({});

  const [ScmRmAvgRate, setScmRmAvgRate] = useState(0);

  //saved items
  const [listItemsRM, setListItemsRM] = useState([]);
  const [listItemsFOH, setListItemsFOH] = useState([]);
  const [listItemsSFG, setListItemsSFG] = useState([]);

  const [listApprovals, setListApprovals] = useState([]);

  //864e5 = 864 × 10⁵ = 86,400,000 milliseconds, which is 1 day.
  const [formDataSearch, setFormDataSearch] = useState({
    from: formatCalendarDate(new Date(Date.now() - 30 * 864e5)),
    to: formatCalendarDate(new Date()),
    FGBOM_TEXT: "",
  });

  const [formDataPrint, setFormDataPrint] = useState({});
  const [showPrint, setShowPrint] = useState(false);
  //modal
  const handleShowModal = (modal) => {
    if (modal === "ITEM_RM") {
      setModalTitle({
        title: "Edit Item RM",
        subTitle: "Item Details Raw Materials",
      });
    } else if (modal === "ITEM_FOH") {
      setModalTitle({
        title: "Edit Item FOH",
        subTitle: "Item Details Factory Overhead",
      });
    } else if (modal === "ITEM_SFG") {
      setModalTitle({
        title: "Edit Item SFG",
        subTitle: "Item Details Semi Finished Goods",
      });
    }
    setShowModal({ show: true, modal: modal });
  };

  const handleHideModal = () => {
    setShowModal({ show: false, modal: "" });
    setModalTitle({ title: "", subTitle: "" });
  };

  useEffect(() => {
    handleFind();
  }, []);

  //=-=-=-=-=-=-=-=-=-=-=-=-START CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  const getCompany = async () => {
    if (listCompany.length > 1) {
      return;
    }
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-company-prd";
      const reqBody = {
        APP_SL: "CGSTORE",
      };
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      const rows = resp?.DynamicData || [];
      //console.log("reqBody", rows);
      setListCompany(rows);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const getPFloors = async (v) => {
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-pfloors-prd";
      const reqBody = {
        SCOMP_ID: String(v),
        APP_SL: "CGSTORE",
      };
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      const rows = resp?.DynamicData || [];
      //console.log("reqBody", rows);
      setListFloors(rows);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const getBOMItem = async (v) => {
    const current_sacom = listCompany.find((item) => item.OID === v);
    //console.log("current_sacom", current_sacom);
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-bom-items-prd";
      const reqBody = {
        SACOM_ID: String(current_sacom.SCOMP_SACOM),
        PRD_TYPE: "BP",
        APP_SL: "CGSTORE",
      };
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      const rows = resp?.DynamicData || [];
      //console.log("reqBody", rows);
      setListBOMItems(rows);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const getRMItem = async (v) => {
    const current_ccom = listCompany.find((item) => item.OID === v);
    //console.log("current_ccom", current_ccom);
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-rm-items-prd";
      const reqBody = {
        CCOM_ID: String(current_ccom.SCOMP_CCOM),
        APP_SL: "CGSTORE",
      };
      //console.log("reqBody", reqBody);
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      //console.log("resp1", resp.DynamicData);
      setListRMItems(resp.DynamicData);
    } catch (error) {
    } finally {
      setIsBusy(false);
    }
  };

  const getFOHItem = async (v) => {
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-foh-items-prd";
      const reqBody = {
        SCOMP_ID: String(v),
        APP_SL: "CGSTORE",
      };
      //console.log("reqBody", reqBody);
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      //console.log("resp1", resp.DynamicData);
      setListFOHItems(resp.DynamicData);
    } catch (error) {
    } finally {
      setIsBusy(false);
    }
  };

  const getSFGItem = async (v) => {
    const current_sacom = listCompany.find((item) => item.OID === v);
    //console.log("current_sacom", current_sacom);
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-bom-items-prd";
      const reqBody = {
        SACOM_ID: String(current_sacom.SCOMP_SACOM),
        PRD_TYPE: "SF",
        APP_SL: "CGSTORE",
      };
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      const rows = resp?.DynamicData || [];
      //console.log("reqBody", rows);
      setListSFGItems(rows);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const getItemUnits = async () => {
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-setup/get-scm-units";
      const reqBody = {
        TYPE_ID: "-",
        APP_SL: "CGSTORE",
      };
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      setListUnits(resp.DynamicData);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const handleChangeSearch = (f, v) => {
    if (f === "FT_DATE") {
      setFormDataSearch((prev) => ({ ...prev, from: v.from, to: v.to }));
    } else {
      setFormDataSearch((prev) => ({ ...prev, [f]: v }));
    }
  };

  //=-=-=-=-=-=-=-=-=-=-=-=-END CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=
  const handleChange = async (f, v) => {
    setFormData((prev) => ({ ...prev, [f]: v }));
    const newErrors = validate({ ...formData, [f]: v }, T_FG_BOM_MASTER);
    setFormErrors(newErrors);

    if (f === "FGBOM_SCOMP" && v) {
      await getPFloors(v);
      await getBOMItem(v);
      await getRMItem(v);
      await getFOHItem(v);
      await getSFGItem(v);
      await getItemUnits();
    } else if (f === "FGBOM_SCOMP" && !v) {
      setListFloors([]);
      setListBOMItems([]);
      setListRMItems([]);
      setListFOHItems([]);
      setListSFGItems([]);
    }

    if (f === "FGBOM_SPROD") {
      const current_bom_item = listBOMItems.find((item) => item.OID === v);
      setFormData((prev) => ({
        ...prev,
        SMUNT_SNAM: current_bom_item?.SMUNT_SNAM,
      }));
    }

    if (f === "PPISUM_SPROD" && v) {
      const current_bom_item = listBOMItems.find((item) => item.OID === v);
      setFormData((prev) => ({
        ...prev,
        SMUNT_SNAM: current_bom_item?.SMUNT_SNAM,
        PPISUM_ALTQNTY: "0",
      }));
    } else if (f === "PPISUM_SPROD" && !v) {
      setFormData((prev) => ({
        ...prev,
        SMUNT_SNAM: "",
        PPISUM_ALTQNTY: "0",
      }));
    }

    // console.log("f", f);
    // console.log("v", v);

    if (
      f === "PPISUM_SCOMP" ||
      f === "PPISUM_PFLOOR" ||
      f === "PPISUM_SPROD" ||
      f === "PPISUM_BOMMASTER"
    ) {
      setListItemsRM([]);
      setListItemsFOH([]);
      setListItemsSFG([]);
    }

    // if (f === "PPISUM_BOMMASTER" && v) {
    //   const current_bom = listBOM.find((item) => item.OID === v);
    //   //console.log("current_bom", current_bom);
    //   setFormData((prev) => ({
    //     ...prev,
    //     PPISUM_ALTQNTY: current_bom?.FGBOM_ALTQNTY,
    //   }));
    //   await getBomItemsRM(v);
    //   await getBomItemsFOH(v);
    //   await getBomItemsSFG(v);
    // } else if (f === "PPISUM_BOMMASTER" && !v) {
    //   setFormData((prev) => ({
    //     ...prev,
    //     PPISUM_ALTQNTY: "0",
    //   }));
    // }

    if (f === "PPISUM_PROQNTY" && v) {
      let enteredValue =
        Number(v || 0) > 9999999999 ? 9999999999 : Number(v || 0);
      //console.log("enteredValue",enteredValue )
      setFormData((prev) => ({
        ...prev,
        PPISUM_PROQNTY: enteredValue,
      }));

      //RAW materials
      setListItemsRM((prev) => {
        return prev.map((item) => {
          let reqQty =
            (item.PPISUD_BOMQNTY * enteredValue) / formData.PPISUM_ALTQNTY;
          return {
            ...item,
            PPISUD_ISUQNTY: reqQty,
          };
        });
      });

      //Factory Overhead
      setListItemsFOH((prev) => {
        return prev.map((item) => {
          let reqQty =
            (item.PPISOVHD_BOMHOUR * enteredValue) / formData.PPISUM_ALTQNTY;
          return {
            ...item,
            PPISOVHD_ISUHOUR: reqQty,
          };
        });
      });

      //output semi-finished
      setListItemsSFG((prev) => {
        return prev.map((item) => {
          let reqQty =
            (item.PPISOUT_BOMQNTY * enteredValue) / formData.PPISUM_ALTQNTY;
          return {
            ...item,
            PPISOUT_OUTQNTY: reqQty,
          };
        });
      });
    }
  };

  const handleEdit = async (rowData) => {
    setPgView("SYS_VW_FRM_1");
    setReadOnly(true);
    setFormErrors({});
    //console.log("rowData", rowData);
    setFormData(rowData);
    setListCompany([
      {
        OID: rowData.FGBOM_SCOMP,
        SCOMP_NAME: rowData.SCOMP_NAME,
        SCOMP_TEXT: rowData.SCOMP_TEXT,
      },
    ]);
    setListFloors([
      {
        OID: rowData.FGBOM_PFLOOR,
        PFLOOR_NAME: rowData.PFLOOR_NAME,
      },
    ]);
    setListBOMItems([
      {
        OID: rowData.FGBOM_SPROD,
        NAME: rowData.SPROD_NAME,
        SMUNT_SNAM: rowData.SMUNT_SNAM,
      },
    ]);

    try {
      setIsBusy(true);
      const reqBodyRM = {
        FG_BOM_MASTER: rowData?.OID,
        APP_SL: "CGSTORE",
      };
      const reqBodyFOH = {
        FG_BOM_MASTER: rowData?.OID,
        APP_SL: "CGSTORE",
      };
      const reqBodySFG = {
        FG_BOM_MASTER: rowData?.OID,
        APP_SL: "CGSTORE",
      };

      const [respRM, respFOH, respSFG] = await Promise.all([
        apiRequest("v5/prd-bom/get-bom-items-rm", {
          body: reqBodyRM,
        }),
        apiRequest("v5/prd-bom/get-bom-items-foh", {
          body: reqBodyFOH,
        }),
        apiRequest("v5/prd-bom/get-bom-items-sfg", {
          body: reqBodySFG,
        }),
      ]);

      setListItemsRM(respRM?.DynamicData || []);
      setListItemsFOH(respFOH?.DynamicData || []);
      setListItemsSFG(respSFG?.DynamicData || []);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddNew = async () => {
    setPgView("SYS_VW_FRM_1");
    setReadOnly(false);
    setStopEdit(false);
    setFormData(dataModel);
    setFormErrors({});
    setListItemsRM([]);
    setListItemsFOH([]);
    setListItemsSFG([]);
    getCompany();
  };

  const handleCancel = () => {
    setPgView("SYS_VW_LST_1");
    setFormData(dataModel);
    setListDataItem([]);
    setListItemsRM([]);
    setListItemsFOH([]);
    setListItemsSFG([]);
    setReadOnly(false);
    setStopEdit(false);
    setFormErrors({});
    setModalTitle({ title: "", subTitle: "" });
    handleHideModal();
    showToast("Page is returned", { type: "info" });
  };

  const handleSubmit = async () => {
    try {
      const newErrors = validate(formData, T_FG_BOM_MASTER);
      setFormErrors(newErrors);
      // console.log(formData);
      // console.log(newErrors);
      if (Object.keys(newErrors).length > 0) {
        return;
      }

      if (listItemsRM.length === 0) {
        showToast("At least 1 Raw Material item is required", {
          type: "warning",
        });
        return;
      }
      if (listItemsFOH.length === 0) {
        showToast("At least 1 Factory Overhead item is required", {
          type: "warning",
        });
        return;
      }
      if (listItemsSFG.length === 0) {
        showToast("At least 1 Semi-Finished item is required", {
          type: "warning",
        });
        return;
      }

      const confirmation = await confirmBox({
        title: "Production BOM",
        message: `Are you sure want to create Production BOM, total ${listItemsRM.length} Input RM, ${listItemsFOH.length} Factory Overhead, ${listItemsSFG.length} Output Items?`,
        confirmText: "Continue",
        variant: "danger",
      });
      if (!confirmation) return;

      const reqBody = {
        ...formData,
        APP_SL: "CGSTORE",
        ITEMSRM: listItemsRM,
        ITEMSFOH: listItemsFOH,
        ITEMSSFG: listItemsSFG,
      };

      //console.log(reqBody);
      //return;
      setIsBusy(true);

      const endUrl = "v5/prd-bom/save-bom";
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      //console.log("resp", resp);
      //return;
      //const rows = resp?.DynamicData || [];
      alertBox({
        title: "Production BOM",
        message: resp.SUCCESS
          ? "Production BOM created successfully."
          : resp.MESSAGE,
        variant: resp.SUCCESS ? "success" : "error",
        confirmText: "Got it",
      });
      addNotification({
        title: "Production BOM",
        message: resp.SUCCESS
          ? "Production BOM created successfully."
          : resp.MESSAGE,
        variant: resp.SUCCESS ? "success" : "danger",
        link: "/prd/bom-management",
      });
      if (resp.SUCCESS) {
        setFormData(dataModel);
        setListDataItem([]);
        setFormErrors({});
        handleFind();
        setPgView("SYS_VW_LST_1");
      }
    } catch (error) {
    } finally {
      setIsBusy(false);
    }
  };

  const handleFind = async () => {
    try {
      setIsBusy(true);
      const endUrl = "v5/prd-bom/get-bom-list";
      const reqBody = {
        FROM_DATE: formatDateForNetCoreAPI(formDataSearch.from),
        TO_DATE: formatDateForNetCoreAPI(formDataSearch.to),
        FGBOM_TEXT: formDataSearch.FGBOM_TEXT,
        APP_SL: "CGSTORE",
      };
      //console.log("formDataSearch", formDataSearch);
      //return;
      const resp = await apiRequest(endUrl, {
        body: reqBody,
      });
      //console.log("resp", resp);
      const rows = resp?.DynamicData || [];
      setListData(rows);
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    if (pgView === "SYS_VW_FRM_1") {
      if (formData.FGBOM_TEXT) {
        setPgName("View - " + formData.FGBOM_TEXT);
      } else {
        setPgName("Create New BOM");
      }
    } else if (pgView === "SYS_VW_LST_1") {
      setPgName("BOM List");
    }
  }, [pgView]);

  //=-=-=-=-=-=-=-=-=-=-=-=-START CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  const handleAddItemRM = () => {
    if (
      !formData.FGBOM_SCOMP ||
      !formData.FGBOM_PFLOOR ||
      !formData.FGBOM_SPROD
    ) {
      showToast("Please enter bom information", { type: "error" });
      return;
    }
    if (!formData.FGBOM_ALTQNTY || Number(formData.FGBOM_ALTQNTY) < 1) {
      showToast("Please enter bom quantity", { type: "error" });
      return;
    }
    setStopEdit(true);
    //ensure 100% copy rows of RM to allow split qty
    setFormDataItemRM(dataModelBom);
    handleShowModal("ITEM_RM");
  };

  const handleChangeItemRM = (f, v) => {
    setFormDataItemRM((prev) => ({ ...prev, [f]: v }));
    if (f === "FGBOMDTL_ITEMID") {
      const current_rm_item = listRMItems.find((item) => item.OID === v);
      //console.log("current_rm_item", current_rm_item)
      setFormDataItemRM((prev) => ({
        ...prev,
        ITMGRP_ID: current_rm_item?.ITMGRP_ID,
        GRP_NAME: current_rm_item?.GRP_NAME,
        ITMUNIT_ID: current_rm_item?.ITMUNIT_ID,
        FGBOMDTL_UNITNAME: current_rm_item?.UNIT_CODE,
        CUNIT_ID: current_rm_item?.CUNIT_ID,
      }));
    }
    const newErrors = validate({ ...formDataItemRM, [f]: v }, T_FG_BOM_DETAILS);
    setFormErrors(newErrors);
  };

  const handleSubmitItemRM = (rowData) => {
    //console.log("formDataItemRM", formDataItemRM);
    const newErrors = validate(formDataItemRM, T_FG_BOM_DETAILS);
    setFormErrors(newErrors);
    //console.log("handleSave: ", newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    const exists = listItemsRM.some(
      (x) => x.FGBOMDTL_ITEMID === formDataItemRM.FGBOMDTL_ITEMID,
    );

    if (exists) {
      showToast("Please select another item", { type: "error" });
      return;
    }
    const current_rm = listRMItems.find(
      (item) => item.OID === formDataItemRM.FGBOMDTL_ITEMID,
    );
    const totalQty = Number(formData.FGBOM_ALTQNTY) || 0;
    const enterQty = Number(formDataItemRM.FGBOMDTL_CONSQNTY) || 0;
    const enterRatio = Number(formDataItemRM.FGBOMDTL_RATIO) || 0;

    if (
      (enterQty === 0 && enterRatio === 0) ||
      (enterQty > 0 && enterRatio > 0)
    ) {
      showToast("Enter Qty or Ratio", { type: "error" });
      return;
    }

    if (enterQty > 0) {
      formDataItemRM.FGBOMDTL_RATIO = (enterQty / totalQty) * 100;
    }
    if (enterRatio > 0) {
      formDataItemRM.FGBOMDTL_CONSQNTY = (enterRatio * totalQty) / 100;
    }

    const itemBody = {
      ...formDataItemRM,
      OID: "-",
      FGBOMDTL_ITMGRP: current_rm.ITMGRP_ID,
      FGBOMDTL_GRPNAME: current_rm.GRP_NAME,
      FGBOMDTL_ITEMID: current_rm.OID,
      FGBOMDTL_ITEMNAME: current_rm.NAME,
      FGBOMDTL_ITMUNITID: current_rm.ITMUNIT_ID,
      FGBOMDTL_UNITNAME: current_rm.UNIT_CODE,
      FGBOMDTL_AVGRATE: formDataItemRM.FGBOMDTL_AVGRATE || ScmRmAvgRate,
      FGBOMDTL_STEP: "STEP 1",
    };
    setListItemsRM((prev) => [...prev, itemBody]);

    if (rowData === "NEXT_ITEM") {
      //return after add item, don't clear state
      return;
    }
    // Clear the item form and close the modal
    setFormDataItemRM({});
    handleHideModal();
  };

  const handleDeleteItemRM = async (rowData) => {
    if (listItemsRM.length < 2) {
      showToast("Cannot remove last item", { type: "error" });
      return;
    }
    const confirm = await confirmBox({
      title: `Remove`,
      message: `Are you sure? ${rowData.FGBOMDTL_ITEMNAME}`,
      confirmText: "Remove",
      cancelText: "Keep",
      variant: "danger",
    });
    if (confirm) {
      const filteredData = listItemsRM.filter(
        (item) => item.FGBOMDTL_ITEMID !== rowData.FGBOMDTL_ITEMID,
      );
      setListItemsRM(filteredData);
      showToast("Item removed", { type: "success" });
    } else {
      showToast("Operation cancelled", { type: "info" });
    }
  };

  const handleAddItemFOH = () => {
    if (
      !formData.FGBOM_SCOMP ||
      !formData.FGBOM_PFLOOR ||
      !formData.FGBOM_SPROD
    ) {
      showToast("Please enter bom information", { type: "error" });
      return;
    }
    if (!formData.FGBOM_ALTQNTY || Number(formData.FGBOM_ALTQNTY) < 1) {
      showToast("Please enter bom quantity", { type: "error" });
      return;
    }
    if (listItemsRM.length < 1) {
      showToast("Please enter RM items", { type: "error" });
      return;
    }
    setStopEdit(true);
    //ensure 100% copy rows of RM to allow split qty
    setFormDataItemFOH(dataModelFoh);
    handleShowModal("ITEM_FOH");
  };

  const handleChangeItemFOH = (f, v) => {
    setFormDataItemFOH((prev) => ({ ...prev, [f]: v }));
    if (f === "FGBOMDTL_ITEMID") {
      const current_rm_item = listFOHItems.find((item) => item.OID === v);
      //console.log("current_rm_item", current_rm_item)
      setFormDataItemFOH((prev) => ({
        ...prev,
        OVERHEAD_MANOVHD: current_rm_item.OID,
        OVERHEAD_CSHD: current_rm_item.MANUFAC_OVRHAD_CSHD,
        OVERHEAD_AHAD: current_rm_item.MANUFAC_OVRHAD_AHAD,
        OVERHEAD_ACCD: current_rm_item.MANUFAC_OVRHAD_ACCD,
        OVERHEAD_NAME: current_rm_item.NAME,
      }));
    }
    const newErrors = validate(
      { ...formDataItemFOH, [f]: v },
      T_FG_BOM_OVERHEAD,
    );
    setFormErrors(newErrors);
  };

  const handleSubmitItemFOH = (rowData) => {
    //console.log("formDataItemFOH", formDataItemFOH);
    const newErrors = validate(formDataItemFOH, T_FG_BOM_OVERHEAD);
    setFormErrors(newErrors);
    //console.log("handleSave: ", newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    const exists = listItemsFOH.some(
      (x) => x.OVERHEAD_MANOVHD === formDataItemFOH.OVERHEAD_MANOVHD,
    );

    if (exists) {
      showToast("Please select another item", { type: "error" });
      return;
    }
    const current_rm = listFOHItems.find(
      (item) => item.OID === formDataItemFOH.OVERHEAD_MANOVHD,
    );
    const totalQty = Number(formData.FGBOM_ALTQNTY) || 0;
    const enterQty = Number(formDataItemFOH.OVERHEAD_HOUR) || 0;
    const enterRatio = Number(formDataItemFOH.OVERHEAD_RATIO) || 0;

    if (
      (enterQty === 0 && enterRatio === 0) ||
      (enterQty > 0 && enterRatio > 0)
    ) {
      showToast("Enter Qty or Ratio", { type: "error" });
      return;
    }

    if (enterQty > 0) {
      formDataItemFOH.OVERHEAD_RATIO = (enterQty / totalQty) * 100;
    }
    if (enterRatio > 0) {
      formDataItemFOH.OVERHEAD_HOUR = (enterRatio * totalQty) / 100;
    }
    const current_itmunit = listUnits.find(
      (item) => item.OID === formDataItemFOH.OVERHEAD_ITMUNIT,
    );

    const itemBody = {
      ...formDataItemFOH,
      OID: "-",
      OVERHEAD_MANOVHD: current_rm.OID,
      OVERHEAD_CSHD: current_rm.MANUFAC_OVRHAD_CSHD,
      OVERHEAD_AHAD: current_rm.MANUFAC_OVRHAD_AHAD,
      OVERHEAD_ACCD: current_rm.MANUFAC_OVRHAD_ACCD,
      OVERHEAD_ITMUNIT: current_itmunit.OID,
      OVERHEAD_NAME: current_rm.NAME,
      ITMUNIT_NAME: current_itmunit.NAME,
      OVERHEAD_STEP: "STEP 1",
    };
    setListItemsFOH((prev) => [...prev, itemBody]);

    if (rowData === "NEXT_ITEM") {
      //return after add item, don't clear state
      return;
    }
    // Clear the item form and close the modal
    setFormDataItemFOH({});
    handleHideModal();
  };

  const handleDeleteItemFOH = async (rowData) => {
    if (listItemsFOH.length < 2) {
      showToast("Cannot remove last item", { type: "error" });
      return;
    }
    const confirm = await confirmBox({
      title: `Remove`,
      message: `Are you sure? ${rowData.OVERHEAD_NAME}`,
      confirmText: "Remove",
      cancelText: "Keep",
      variant: "danger",
    });
    if (confirm) {
      const filteredData = listItemsFOH.filter(
        (item) => item.OVERHEAD_MANOVHD !== rowData.OVERHEAD_MANOVHD,
      );
      setListItemsFOH(filteredData);
      showToast("Item removed", { type: "success" });
    } else {
      showToast("Operation cancelled", { type: "info" });
    }
  };

  const handleAddItemSFG = () => {
    if (
      !formData.FGBOM_SCOMP ||
      !formData.FGBOM_PFLOOR ||
      !formData.FGBOM_SPROD
    ) {
      showToast("Please enter bom information", { type: "error" });
      return;
    }
    if (!formData.FGBOM_ALTQNTY || Number(formData.FGBOM_ALTQNTY) < 1) {
      showToast("Please enter bom quantity", { type: "error" });
      return;
    }
    if (listItemsFOH.length < 1) {
      showToast("Please enter FOH items", { type: "error" });
      return;
    }
    setStopEdit(true);
    //ensure 100% copy rows of RM to allow split qty
    setFormDataItemSFG(dataModelOut);
    handleShowModal("ITEM_SFG");
  };

  const handleChangeItemSFG = (f, v) => {
    setFormDataItemSFG((prev) => ({ ...prev, [f]: v }));
    const newErrors = validate({ ...formDataItemSFG, [f]: v }, T_FG_BOM_OUTPUT);
    setFormErrors(newErrors);
  };

  const handleSubmitItemSFG = (rowData) => {
    //console.log("formDataItemSFG", formDataItemSFG);
    const newErrors = validate(formDataItemSFG, T_FG_BOM_OUTPUT);
    setFormErrors(newErrors);
    //console.log("handleSave: ", newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    const exists = listItemsSFG.some(
      (x) => x.BOMOUTPUT_SPROD === formDataItemSFG.BOMOUTPUT_SPROD,
    );

    if (exists) {
      showToast("Please select another item", { type: "error" });
      return;
    }
    const current_rm = listSFGItems.find(
      (item) => item.OID === formDataItemSFG.BOMOUTPUT_SPROD,
    );
    const totalQty = Number(formData.FGBOM_ALTQNTY) || 0;
    const enterQty = Number(formDataItemSFG.BOMOUTPUT_OUTQNTY) || 0;
    const enterRatio = Number(formDataItemSFG.BOMOUTPUT_RATIO) || 0;

    if (
      (enterQty === 0 && enterRatio === 0) ||
      (enterQty > 0 && enterRatio > 0)
    ) {
      showToast("Enter Qty or Ratio", { type: "error" });
      return;
    }

    if (enterQty > 0) {
      formDataItemSFG.BOMOUTPUT_RATIO = (enterQty / totalQty) * 100;
    }
    if (enterRatio > 0) {
      formDataItemSFG.BOMOUTPUT_OUTQNTY = (enterRatio * totalQty) / 100;
    }

    const itemBody = {
      ...formDataItemSFG,
      OID: "-",
      BOMOUTPUT_SPROD: current_rm.OID,
      BOMOUTPUT_SPROD_NAME: current_rm.NAME,
      BOMOUTPUT_SPROD_TEXT: current_rm.SPROD_TEXT,
      BOMOUTPUT_SMUNT: current_rm.SPROD_WUNT,
      BOMOUTPUT_SMUNT_NAME: current_rm.SMUNT_SNAM,
      BOMOUTPUT_STEP: "STEP 1",
    };
    setListItemsSFG((prev) => [...prev, itemBody]);

    if (rowData === "NEXT_ITEM") {
      //return after add item, don't clear state
      return;
    }
    // Clear the item form and close the modal
    setFormDataItemSFG({});
    handleHideModal();
  };

  const handleDeleteItemSFG = async (rowData) => {
    if (listSFGItems.length < 2) {
      showToast("Cannot remove last item", { type: "error" });
      return;
    }
    const confirm = await confirmBox({
      title: `Remove`,
      message: `Are you sure? ${rowData.BOMOUTPUT_SPROD_NAME}`,
      confirmText: "Remove",
      cancelText: "Keep",
      variant: "danger",
    });
    if (confirm) {
      const filteredData = listItemsSFG.filter(
        (item) => item.BOMOUTPUT_SPROD !== rowData.BOMOUTPUT_SPROD,
      );
      setListItemsSFG(filteredData);
      showToast("Item removed", { type: "success" });
    } else {
      showToast("Operation cancelled", { type: "info" });
    }
  };

  const handlePrintShow = () => {
    const supplier = ""; // listSuppliers.find((s) => s.SUPP_ID === formData.SUPP_ID);
    //approvals is later gether from API, now demo data
    setFormDataPrint({
      ...formData,
      SUPP_NAME: supplier?.SUPP_NAME || formData.SUPP_NAME,
      CONT_NO: supplier?.CONT_NO || formData.CONT_NO,
      CONT_ADD: supplier?.CONT_ADD || formData.CONT_ADD,
      items: listDataItem,
      // approvals: listApprovals.map((f) => {
      //   return {
      //     name: f.USER_NAME || f.DISP_NAME,
      //     designation: f.DESIGNATION || "",
      //     date: formatDateTime(f.DT_INSERTED),
      //     signature: f.SIGNATURE_NAME,
      //   };
      // }),
    });
    setShowPrint(true);
  };

  const handlePrintHide = () => {
    setShowPrint(false);
    setFormDataPrint({});
  };

  //=-=-=-=-=-=-=-=-=-=-=-=-END CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  return {
    isBusy,
    pgView,
    pgName,
    readOnly,
    stopEdit,
    listData,
    formData,
    listDataItem,
    formDataItem,
    formErrors,
    //others
    listCompany,
    listFloors,
    listUnits,
    listBOMItems,
    listRMItems,
    listFOHItems,
    listSFGItems,
    listItemsRM,
    listItemsFOH,
    listItemsSFG,
    formDataSearch,
    formDataItemRM,
    formDataItemFOH,
    formDataItemSFG,
    handleChange,
    handleEdit,
    handleAddNew,
    handleCancel,
    handleSubmit,
    handleFind,
    handleChangeSearch,
    //item
    handleAddItemRM,
    handleChangeItemRM,
    handleSubmitItemRM,
    handleDeleteItemRM,

    handleAddItemFOH,
    handleChangeItemFOH,
    handleSubmitItemFOH,
    handleDeleteItemFOH,

    handleAddItemSFG,
    handleChangeItemSFG,
    handleSubmitItemSFG,
    handleDeleteItemSFG,

    //modal
    showModal,
    modalTitle,
    handleShowModal,
    handleHideModal,
    //print
    formDataPrint,
    showPrint,
    handlePrintShow,
    handlePrintHide,
  };
};
export default useBomManager;
